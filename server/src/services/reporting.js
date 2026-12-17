'use strict';

const { OPERATION_UID, OPERATION_ITEM_UID } = require('../utils/constants');

module.exports = ({ strapi }) => ({
  async operationReport(publicId) {
    const op = await strapi.plugin('content-ops').service('operation').findByPublicId(publicId);
    if (!op) return null;
    const items = await strapi.documents(OPERATION_ITEM_UID).findMany({
      filters: { operation: { documentId: { $eq: op.documentId } } },
      limit: 10000,
    });
    const byStatus = items.reduce((acc, row) => {
      acc[row.itemStatus] = (acc[row.itemStatus] || 0) + 1;
      return acc;
    }, {});
    return {
      publicId: op.publicId,
      label: op.label,
      operationType: op.operationType,
      contentTypeUid: op.contentTypeUid,
      fieldPath: op.fieldPath,
      status: op.status,
      affectedTotal: op.affectedTotal,
      processedCount: op.processedCount,
      successCount: op.successCount,
      failureCount: op.failureCount,
      localeScope: op.localeScope,
      statusScope: op.statusScope,
      startedAt: op.startedAt,
      finishedAt: op.finishedAt,
      itemBreakdown: byStatus,
      failureSamples: items
        .filter((i) => i.itemStatus === 'failed')
        .slice(0, 20)
        .map((i) => ({
          documentId: i.targetDocumentId,
          locale: i.locale,
          errorCode: i.errorCode,
          errorMessage: i.errorMessage,
        })),
    };
  },

  async overview({ days = 30 } = {}) {
    const since = new Date();
    since.setDate(since.getDate() - Math.min(days, 365));
    const ops = await strapi.documents(OPERATION_UID).findMany({
      filters: { createdAt: { $gte: since.toISOString() } },
      sort: 'createdAt:desc',
      limit: 500,
    });
    const byStatus = {};
    const byType = {};
    let totalSuccess = 0;
    let totalFailed = 0;
    for (const op of ops) {
      byStatus[op.status] = (byStatus[op.status] || 0) + 1;
      byType[op.operationType] = (byType[op.operationType] || 0) + 1;
      totalSuccess += op.successCount || 0;
      totalFailed += op.failureCount || 0;
    }
    return {
      periodDays: days,
      operationCount: ops.length,
      byStatus,
      byType,
      itemsSucceeded: totalSuccess,
      itemsFailed: totalFailed,
      recent: ops.slice(0, 10).map((o) => ({
        publicId: o.publicId,
        label: o.label,
        status: o.status,
        operationType: o.operationType,
        affectedTotal: o.affectedTotal,
        createdAt: o.createdAt,
      })),
    };
  },
});