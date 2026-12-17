'use strict';

const {
  getTopLevelFieldValue,
  computeAfterValue,
  formatFieldPreview,
  applyCsvRowValue,
  fieldValuesEqual,
  getReadPopulate,
  parseFieldPath,
} = require('../utils/field-transform');

module.exports = ({ strapi }) => ({
  getReadParams(plan) {
    const populate = getReadPopulate(plan.fieldPath);
    return {
      filters: plan.filter || {},
      locale: plan.localeScope === '*' ? undefined : plan.localeScope,
      status: plan.statusScope || 'draft',
      populate: populate.length ? populate : undefined,
    };
  },
  async countAffected(plan, contentTypeUid) {
    const params = this.getReadParams(plan);
    if (plan.operationType === 'CSV_IMPORT' && plan.parameters?.rowMap) {
      return Object.keys(plan.parameters.rowMap).length;
    }
    try {
      return await strapi.documents(contentTypeUid).count(params);
    } catch {
      const limit = strapi.config.get('plugin::content-ops').maxAffectedHardLimit + 1;
      return (await strapi.documents(contentTypeUid).findMany({ ...params, limit })).length;
    }
  },
  buildRowParameters(plan, doc, fieldMeta) {
    const params = applyCsvRowValue(plan.parameters || {}, doc);
    return { ...params, _parsedPath: parseFieldPath(plan.fieldPath), _fieldMeta: fieldMeta };
  },
  async previewPage(plan, contentTypeUid, { page = 1, pageSize = 50, knownTotal } = {}) {
    const cfg = strapi.config.get('plugin::content-ops');
    const limit = Math.min(pageSize, cfg.maxPreviewLimit);
    const start = (Math.max(page, 1) - 1) * limit;
    const docs = await strapi.plugin('content-ops').service('documentFetch').fetchDocsForPlan(plan, this, {
      start,
      limit,
    });

    const fieldMeta = strapi.plugin('content-ops').service('schemaAllowlist').getFieldMeta(contentTypeUid, plan.fieldPath);

    const rows = docs.map((doc) => {
      if (fieldMeta.kind === 'relation') {
        const before = doc[plan.fieldPath];
        const after = plan.parameters?.documentIds || [];
        return {
          documentId: doc.documentId,
          locale: doc.locale,
          status: plan.statusScope,
          fieldPath: plan.fieldPath,
          before: formatFieldPreview(before, fieldMeta),
          after: formatFieldPreview(after, fieldMeta),
        };
      }
      if (fieldMeta.kind === 'media') {
        const before = doc[plan.fieldPath];
        const after = plan.parameters?.clear
          ? null
          : plan.parameters?.fileDocumentIds || plan.parameters?.fileDocumentId;
        return {
          documentId: doc.documentId,
          locale: doc.locale,
          status: plan.statusScope,
          fieldPath: plan.fieldPath,
          before: formatFieldPreview(before, fieldMeta),
          after: formatFieldPreview(after, fieldMeta),
        };
      }
      const rowParams = this.buildRowParameters(plan, doc, fieldMeta);
      const before = getTopLevelFieldValue(doc, plan.fieldPath);
      const after = computeAfterValue(plan.operationType, before, rowParams, fieldMeta);
      return {
        documentId: doc.documentId,
        locale: doc.locale,
        status: plan.statusScope,
        fieldPath: plan.fieldPath,
        before: formatFieldPreview(before, fieldMeta),
        after: formatFieldPreview(after, fieldMeta),
        unchanged: fieldValuesEqual(before, after),
      };
    });

    return {
      total: knownTotal !== undefined && knownTotal !== null ? knownTotal : await this.countAffected(plan, contentTypeUid),
      page,
      pageSize: limit,
      rows,
      unsupported: [],
    };
  },

  async exportDiffCsv(plan, contentTypeUid, { onlyChanged = true, operationMeta = {} } = {}) {
    const cfg = strapi.config.get('plugin::content-ops');
    const maxRows = cfg.maxPreviewExportRows ?? cfg.maxAffectedHardLimit ?? 10_000;
    const total = await this.countAffected(plan, contentTypeUid);
    if (total > maxRows) {
      const err = new Error(
        `Export limited to ${maxRows} entries (operation matches ${total}). Narrow the filter or raise maxPreviewExportRows.`
      );
      err.status = 413;
      throw err;
    }
    const batchSize = Math.min(Math.max(cfg.batchSize || 25, 1), cfg.maxPreviewLimit || 100);
    let included = 0;
    let skippedUnchanged = 0;
    const allRows = [];
    const pages = Math.ceil(total / batchSize) || 1;
    for (let page = 1; page <= pages; page += 1) {
      const { rows } = await this.previewPage(plan, contentTypeUid, {
        page,
        pageSize: batchSize,
        knownTotal: total,
      });
      for (const row of rows) {
        if (onlyChanged && row.unchanged) {
          skippedUnchanged += 1;
          continue;
        }
        allRows.push(row);
        included += 1;
      }
    }
    allRows.sort((a, b) => {
      const loc = String(a.locale || '').localeCompare(String(b.locale || ''));
      if (loc !== 0) return loc;
      return String(a.documentId || '').localeCompare(String(b.documentId || ''));
    });
    const csv = strapi.plugin('content-ops').service('csv').previewDiffToCsv(allRows, {
      plan,
      operationMeta,
      stats: { total, included, skippedUnchanged },
    });
    return { csv, stats: { total, included, skippedUnchanged } };
  },
});