'use strict';

module.exports = ({ strapi }) => ({
  displayFieldsFor(uid) {
    const model = strapi.contentTypes[uid];
    if (!model) return [];
    return Object.entries(model.attributes || {})
      .filter(([, attr]) => ['string', 'text', 'uid', 'enumeration'].includes(attr.type))
      .slice(0, 4)
      .map(([name]) => name);
  },
  async browse(contentTypeUid, { page = 1, pageSize = 25, locale, status = 'draft', filter = {} }) {
    strapi.plugin('content-ops').service('schemaAllowlist').assertContentType(contentTypeUid);
    strapi.plugin('content-ops').service('queryValidator').validateFilter(filter);
    const limit = Math.min(pageSize, 100);
    const start = (page - 1) * limit;
    const params = {
      filters: filter,
      locale: locale === '*' || !locale ? undefined : locale,
      status,
      limit,
      start,
      fields: ['documentId', 'locale', 'updatedAt', ...this.displayFieldsFor(contentTypeUid)],
    };
    const rows = await strapi.documents(contentTypeUid).findMany(params);
    let total = rows.length;
    try {
      total = await strapi.documents(contentTypeUid).count({
        filters: filter,
        locale: params.locale,
        status,
      });
    } catch {
      total = start + rows.length;
    }
    return { page, pageSize: limit, total, rows };
  },
});