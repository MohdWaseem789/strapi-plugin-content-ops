'use strict';

const { plugin } = require('../utils/controller-context');

module.exports = ({ strapi }) => ({
  async find(ctx) {
    ctx.body = { results: await plugin(strapi).service('template').list() };
  },
  async create(ctx) {
    const body = ctx.request.body || {};
    try {
      await plugin(strapi).service('operationPayload').assertCreateBodyAsync({
        contentTypeUid: body.contentTypeUid,
        fieldPath: body.fieldPath,
        operationType: body.operationType,
        parameters: body.parameters || {},
        filter: body.filter || {},
      });
    } catch (e) {
      return ctx.badRequest(e.message);
    }
    const row = await plugin(strapi).service('template').create(body, ctx.state.user.id);
    ctx.status = 201;
    ctx.body = row;
  },
  async remove(ctx) {
    await plugin(strapi).service('template').delete(ctx.params.documentId);
    ctx.status = 204;
  },
  async exportPack(ctx) {
    const templates = await plugin(strapi).service('template').list();
    const pack = plugin(strapi).service('template').exportPack(templates);
    ctx.set('Content-Type', 'application/json; charset=utf-8');
    ctx.set('Content-Disposition', 'attachment; filename="content-ops-templates.json"');
    ctx.body = pack;
  },
  async importPack(ctx) {
    const body = ctx.request.body || {};
    try {
      const result = await plugin(strapi)
        .service('template')
        .importPack(body, ctx.state.user.id, { onDuplicate: body.onDuplicate || 'rename' });
      ctx.status = 201;
      ctx.body = result;
    } catch (e) {
      return ctx.badRequest(e.message);
    }
  },
});