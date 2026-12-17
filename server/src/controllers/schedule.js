'use strict';

const svc = (strapi, n) => strapi.plugin('content-ops').service(n);

module.exports = ({ strapi }) => ({
  async find(ctx) {
    ctx.body = { results: await svc(strapi, 'schedule').list() };
  },
  async create(ctx) {
    const body = ctx.request.body || {};
    if (!body.label || !body.runAt || !body.planPayload) return ctx.badRequest('label, runAt, planPayload required');
    const row = await svc(strapi, 'schedule').create(body, ctx.state.user.id);
    ctx.status = 201;
    ctx.body = row;
  },
  async cancel(ctx) {
    ctx.body = await svc(strapi, 'schedule').cancel(ctx.params.documentId);
  },
});