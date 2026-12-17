'use strict';

const { SNAPSHOT_UID } = require('./utils/constants');

const RBAC_ACTIONS = [
  { section: 'plugins', displayName: 'Access ContentOps', uid: 'access', pluginName: 'content-ops' },
  { section: 'plugins', displayName: 'Read operations and preview', uid: 'read', pluginName: 'content-ops' },
  { section: 'plugins', displayName: 'Execute bulk operations', uid: 'execute', pluginName: 'content-ops' },
  { section: 'plugins', displayName: 'Approve large operations', uid: 'approve', pluginName: 'content-ops' },
  { section: 'plugins', displayName: 'Rollback operations', uid: 'rollback', pluginName: 'content-ops' },
  { section: 'plugins', displayName: 'Export operation reports', uid: 'export', pluginName: 'content-ops' },
];

module.exports = async ({ strapi }) => {
  await strapi.admin.services.permission.actionProvider.registerMany(RBAC_ACTIONS);
  strapi.cron.add({
    contentOpsSnapshotPurge: {
      task: async () => {
        const now = new Date().toISOString();
        const expired = await strapi.documents(SNAPSHOT_UID).findMany({
          filters: { expiresAt: { $lt: now } },
          limit: 500,
        });
        for (const row of expired) {
          await strapi.documents(SNAPSHOT_UID).delete({ documentId: row.documentId });
        }
      },
      options: { rule: '0 3 * * *' },
    },
    contentOpsScheduleRunner: {
      task: async () => {
        await strapi.plugin('content-ops').service('schedule').tick();
      },
      options: { rule: '* * * * *' },
    },
  });
  strapi.plugin('content-ops').service('jobRunner').start();
  strapi.log.info('[content-ops] bootstrapped');
};