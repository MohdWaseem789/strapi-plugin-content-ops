'use strict';

const { OPERATION_UID } = require('../utils/constants');

module.exports = ({ strapi }) => {
  let intervalId = null;
  let processing = false;
  return {
    stop() {
      if (intervalId) clearInterval(intervalId);
      intervalId = null;
    },
    start() {
      if (intervalId) return;
      intervalId = setInterval(() => this.tick().catch(() => {}), 10_000);
      setImmediate(() => this.tick().catch(() => {}));
    },
    async tick() {
      if (processing) return;
      processing = true;
      try {
        const queued = await strapi.documents(OPERATION_UID).findMany({
          filters: { status: { $eq: 'queued' } },
          sort: 'createdAt:asc',
          limit: 1,
        });
        const op = queued[0];
        if (op) await strapi.plugin('content-ops').service('executor').runOperation(op.documentId);
      } finally {
        processing = false;
      }
    },
  };
};