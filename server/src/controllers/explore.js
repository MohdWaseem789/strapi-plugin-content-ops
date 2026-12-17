'use strict';

const { assertMaxBytes } = require('../utils/request');

module.exports = ({ strapi }) => ({
  async browse(ctx) {
    const { contentTypeUid } = ctx.params;
    const { page, pageSize, locale, status } = ctx.query;
    let filter = {};
    const cfg = strapi.config.get('plugin::content-ops');
    try {
      const raw = ctx.query.filter || '{}';
      assertMaxBytes('Filter JSON', raw, cfg.maxFilterJsonBytes || 64_000);
      filter = JSON.parse(raw);
    } catch (e) {
      return ctx.badRequest(e.message || 'Invalid filter JSON');
    }
    try {
      ctx.body = await strapi.plugin('content-ops').service('explore').browse(contentTypeUid, {
        page: Number(page) || 1,
        pageSize: Number(pageSize) || 25,
        locale,
        status: status || 'draft',
        filter,
      });
    } catch (e) {
      return ctx.badRequest(e.message);
    }
  },
});