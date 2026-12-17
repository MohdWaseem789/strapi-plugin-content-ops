'use strict';

const { SCHEDULED_UID } = require('../utils/constants');

module.exports = ({ strapi }) => {
  const plugin = () => strapi.plugin('content-ops');
  return {
    async list() {
      return strapi.documents(SCHEDULED_UID).findMany({ sort: 'runAt:asc', limit: 200 });
    },
    async create(body, adminUserId) {
      await plugin().service('operationPayload').assertCreateBodyAsync(body.planPayload || {});
      return strapi.documents(SCHEDULED_UID).create({
        data: { ...body, adminUserId, status: 'pending' },
      });
    },
    async cancel(documentId) {
      return strapi.documents(SCHEDULED_UID).update({ documentId, data: { status: 'cancelled' } });
    },
    async tick() {
      const now = new Date().toISOString();
      const due = await strapi.documents(SCHEDULED_UID).findMany({
        filters: { status: { $eq: 'pending' }, runAt: { $lte: now } },
        limit: 5,
      });
      for (const job of due) {
        await this.runOne(job);
      }
    },
    async runOne(job) {
      await strapi.documents(SCHEDULED_UID).update({ documentId: job.documentId, data: { status: 'running' } });
      try {
        const result = await plugin().service('operationWorkflow').prepareScheduledRun(job.planPayload || {}, job.adminUserId);
        await strapi.documents(SCHEDULED_UID).update({
          documentId: job.documentId,
          data: { status: 'completed', lastOperationPublicId: result.publicId },
        });
        if (job.cronRule) {
          const next = new Date(job.runAt);
          next.setDate(next.getDate() + 1);
          await strapi.documents(SCHEDULED_UID).create({
            data: {
              label: job.label,
              runAt: next.toISOString(),
              cronRule: job.cronRule,
              planPayload: job.planPayload,
              adminUserId: job.adminUserId,
              status: 'pending',
            },
          });
        }
      } catch (e) {
        await strapi.documents(SCHEDULED_UID).update({
          documentId: job.documentId,
          data: { status: 'failed', lastOperationPublicId: null },
        });
        strapi.log.error(`[content-ops] scheduled run failed: ${e.message}`);
      }
    },
  };
};