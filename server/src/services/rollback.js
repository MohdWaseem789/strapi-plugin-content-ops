'use strict';

const { OPERATION_UID, OPERATION_ITEM_UID, SNAPSHOT_UID } = require('../utils/constants');
const { getReadPopulate } = require('../utils/field-transform');
const { resolveItemLocale, documentQueryLocale } = require('../utils/locale');
const { updatedAtMismatch } = require('../utils/updated-at');

module.exports = ({ strapi }) => {
  const svc = (n) => strapi.plugin('content-ops').service(n);
  return {
    async rollback(operationDocumentId, { force = false, documentIds = null }, adminUserId) {
      const op = await strapi.documents(OPERATION_UID).findOne({ documentId: operationDocumentId });
      if (!op) throw new Error('Operation not found');
      if (!['completed', 'partially_failed'].includes(op.status)) {
        throw new Error('Operation is not rollback eligible');
      }

      let items = await strapi.documents(OPERATION_ITEM_UID).findMany({
        filters: { operation: { documentId: { $eq: operationDocumentId } }, itemStatus: { $eq: 'success' } },
        limit: 10000,
      });
      if (Array.isArray(documentIds) && documentIds.length) {
        const allowed = new Set(documentIds.map(String));
        items = items.filter((item) => allowed.has(item.targetDocumentId));
        if (!items.length) throw new Error('No matching successful items to roll back');
      }

      const populate = getReadPopulate(op.fieldPath);
      const conflicts = [];
      let restored = 0;
      for (const item of items) {
        const snapRows = await strapi.documents(SNAPSHOT_UID).findMany({
          filters: { operationItem: { documentId: { $eq: item.documentId } } },
          limit: 1,
        });
        const snapRow = snapRows[0];
        if (!snapRow) continue;
        const payload = svc('snapshot').decryptSnapshot(snapRow);
        const locale = resolveItemLocale(item, op, snapRow, strapi);
        const localeParams = documentQueryLocale(locale);
        const current = await strapi.documents(op.contentTypeUid).findOne({
          documentId: item.targetDocumentId,
          ...localeParams,
          status: op.statusScope || 'draft',
          populate: populate.length ? populate : undefined,
        });
        const rollbackBaselineUpdatedAt = item.appliedUpdatedAt || payload.meta?.appliedUpdatedAt || null;
        if (
          !force &&
          rollbackBaselineUpdatedAt &&
          current?.updatedAt &&
          updatedAtMismatch(rollbackBaselineUpdatedAt, current.updatedAt)
        ) {
          conflicts.push({
            documentId: item.targetDocumentId,
            locale,
            reason: 'entry_modified_since_operation',
            appliedUpdatedAt: rollbackBaselineUpdatedAt,
            currentUpdatedAt: current.updatedAt,
          });
          continue;
        }
        await strapi.documents(op.contentTypeUid).update({
          documentId: item.targetDocumentId,
          ...localeParams,
          data: svc('snapshot').toRollbackPatch(payload),
        });
        await strapi.documents(OPERATION_ITEM_UID).update({ documentId: item.documentId, data: { itemStatus: 'rolled_back' } });
        restored += 1;
      }
      if (conflicts.length && !force) {
        const err = new Error(
          'Rollback conflicts detected: one or more entries were edited after this operation. Use force rollback to overwrite current content.'
        );
        err.status = 409;
        err.details = { conflicts, restored };
        throw err;
      }
      const remainingSuccess = await strapi.documents(OPERATION_ITEM_UID).count({
        filters: { operation: { documentId: { $eq: operationDocumentId } }, itemStatus: { $eq: 'success' } },
      });
      if (remainingSuccess === 0) {
        await svc('operation').updateByDocumentId(operationDocumentId, {
          status: 'rolled_back',
          rolledBackAt: new Date().toISOString(),
        });
      }
      const partial = Array.isArray(documentIds) && documentIds.length > 0;
      await svc('audit').log({
        eventType: 'operation.rolled_back',
        operationDocumentId,
        adminUserId,
        metadata: { restored, force, partial, documentIds: partial ? documentIds : undefined, remainingSuccess },
      });
      return { restored, conflicts, partial, remainingSuccess };
    },
  };
};