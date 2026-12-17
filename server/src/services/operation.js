'use strict';

const crypto = require('crypto');
const { OPERATION_UID, MUTABLE_OPERATION_STATUSES } = require('../utils/constants');

function normalizeParameters(operationType, parameters, csvSvc, cfg) {
  const params = { ...(parameters || {}) };
  if (operationType === 'CSV_IMPORT') {
    if (params.csvText) {
      const { rows } = csvSvc.parseCsv(params.csvText);
      const built = csvSvc.rowsToImportParameters(rows);
      params.rows = built.rows;
      params.rowMap = built.rowMap;
      delete params.csvText;
    }
    if ((params.rows?.length || 0) > cfg.maxCsvImportRows) {
      throw new Error(`CSV import exceeds max ${cfg.maxCsvImportRows} rows`);
    }
    if (!params.rows?.length) throw new Error('CSV_IMPORT requires rows or csvText');
  }
  return params;
}

module.exports = ({ strapi }) => ({
  async findByPublicId(publicId) {
    const rows = await strapi.documents(OPERATION_UID).findMany({ filters: { publicId: { $eq: publicId } }, limit: 1 });
    return rows[0] || null;
  },
  async createDraft(body, adminUserId) {
    const cfg = strapi.config.get('plugin::content-ops');
    const csvSvc = strapi.plugin('content-ops').service('csv');
    const parameters = normalizeParameters(body.operationType, body.parameters, csvSvc, cfg);
    return strapi.documents(OPERATION_UID).create({
      data: {
        label: body.label,
        operationType: body.operationType,
        contentTypeUid: body.contentTypeUid,
        localeScope: body.localeScope || 'en',
        statusScope: body.statusScope || 'draft',
        fieldPath: body.fieldPath,
        filter: body.filter || {},
        parameters,
        publicId: crypto.randomUUID(),
        status: 'draft',
        adminUserId,
        processedCount: 0,
        successCount: 0,
        failureCount: 0,
        lastBatchIndex: -1,
        cancelRequested: false,
      },
    });
  },
  async updateByDocumentId(documentId, data) {
    return strapi.documents(OPERATION_UID).update({ documentId, data });
  },
  async list({ page = 1, pageSize = 25, contentTypeUid, status }) {
    const filters = {};
    if (contentTypeUid) filters.contentTypeUid = { $eq: contentTypeUid };
    if (status) filters.status = { $eq: status };
    const limit = Math.min(pageSize, 100);
    const rows = await strapi.documents(OPERATION_UID).findMany({
      filters,
      sort: 'createdAt:desc',
      limit,
      start: (page - 1) * limit,
    });
    return { rows, page, pageSize: limit };
  },
  assertMutable(op) {
    if (!MUTABLE_OPERATION_STATUSES.has(op.status)) throw new Error(`Operation cannot be modified in status ${op.status}`);
  },
});