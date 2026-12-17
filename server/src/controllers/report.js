'use strict';

const { plugin } = require('../utils/controller-context');

module.exports = ({ strapi }) => ({
  async overview(ctx) {
    const days = Number(ctx.query.days) || 30;
    ctx.body = await plugin(strapi).service('reporting').overview({ days });
  },

  async operation(ctx) {
    const report = await plugin(strapi).service('reporting').operationReport(ctx.params.publicId);
    if (!report) return ctx.notFound();
    ctx.body = report;
  },
});