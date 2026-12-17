'use strict';

const { documentQueryLocale } = require('../utils/locale');

module.exports = ({ strapi }) => ({
  async fetchDocsForPlan(plan, previewSvc, { start = 0, limit = 25 }) {
    const readParams = previewSvc.getReadParams(plan);
    if (plan.operationType === 'CSV_IMPORT' && plan.parameters?.rows?.length) {
      const slice = plan.parameters.rows.slice(start, start + limit);
      const docs = [];
      for (const row of slice) {
        const locale = row.locale || plan.localeScope;
        const doc = await strapi.documents(plan.contentTypeUid).findOne({
          documentId: row.documentId,
          ...documentQueryLocale(locale !== '*' ? locale : undefined),
          status: plan.statusScope || 'draft',
          populate: readParams.populate,
        });
        if (doc) docs.push(doc);
      }
      return docs;
    }
    return strapi.documents(plan.contentTypeUid).findMany({ ...readParams, limit, start });
  },
});