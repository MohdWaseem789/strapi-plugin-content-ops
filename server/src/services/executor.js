'use strict';

const { OPERATION_UID, OPERATION_ITEM_UID } = require('../utils/constants');
const {
  getTopLevelFieldValue,
  computeAfterValue,
  buildUpdatePatch,
  buildRelationPatch,
  buildMediaPatch,
  applyCsvRowValue,
  fieldValuesEqual,
  parseFieldPath,
} = require('../utils/field-transform');
const { resolveEntryLocale, documentQueryLocale } = require('../utils/locale');

module.exports = ({ strapi }) => {
  const svc = (n) => strapi.plugin('content-ops').service(n);
  return {
    async fetchBatchDocs(plan, preview, start, batchSize) {
      return strapi.plugin('content-ops').service('documentFetch').fetchDocsForPlan(plan, preview, {
        start,
        limit: batchSize,
      });
    },
    async runOperation(operationDocumentId) {
      const op = await strapi.documents(OPERATION_UID).findOne({ documentId: operationDocumentId });
      if (!op?.plan) throw new Error('Operation plan missing');
      const plan = op.plan;
      const cfg = strapi.config.get('plugin::content-ops');
      const preview = svc('preview');
      const fieldMeta = svc('schemaAllowlist').getFieldMeta(plan.contentTypeUid, plan.fieldPath);
      const total =
        plan.operationType === 'CSV_IMPORT' && plan.parameters?.rows?.length
          ? plan.parameters.rows.length
          : op.affectedTotal ?? (await preview.countAffected(plan, plan.contentTypeUid));
      const batchSize = cfg.batchSize;
      let start = (op.lastBatchIndex + 1) * batchSize;

      await svc('operation').updateByDocumentId(operationDocumentId, {
        status: 'running',
        startedAt: op.startedAt || new Date().toISOString(),
        heartbeatAt: new Date().toISOString(),
        affectedTotal: total,
      });

      while (start < total) {
        const current = await strapi.documents(OPERATION_UID).findOne({ documentId: operationDocumentId });
        if (current.cancelRequested) {
          await svc('operation').updateByDocumentId(operationDocumentId, {
            status: 'cancelled',
            finishedAt: new Date().toISOString(),
          });
          return;
        }
        const batchIndex = Math.floor(start / batchSize);
        const docs = await this.fetchBatchDocs(plan, preview, start, batchSize);

        await strapi.db.transaction(async () => {
          for (const doc of docs) {
            const entryLocale = resolveEntryLocale(doc, plan.localeScope, strapi);
            let before;
            let after;
            let patch;
            if (fieldMeta.kind === 'relation') {
              before = doc[plan.fieldPath];
              after = plan.parameters?.documentIds;
              patch = buildRelationPatch(plan.fieldPath, plan.parameters || {});
            } else if (fieldMeta.kind === 'media') {
              before = doc[plan.fieldPath];
              patch = buildMediaPatch(plan.fieldPath, plan.parameters || {});
              after = plan.parameters;
            } else {
              const rowParams = {
                ...applyCsvRowValue(plan.parameters || {}, doc),
                _parsedPath: parseFieldPath(plan.fieldPath),
                _fieldMeta: fieldMeta,
              };
              before = getTopLevelFieldValue(doc, plan.fieldPath);
              after = computeAfterValue(plan.operationType, before, rowParams, fieldMeta);
              patch = buildUpdatePatch(plan.fieldPath, after, doc);
            }
            if (!['relation', 'media'].includes(fieldMeta.kind) && fieldValuesEqual(before, after)) {
              await strapi.documents(OPERATION_ITEM_UID).create({
                data: {
                  operation: operationDocumentId,
                  targetDocumentId: doc.documentId,
                  locale: entryLocale,
                  batchIndex,
                  itemStatus: 'skipped',
                },
              });
              continue;
            }
            const item = await strapi.documents(OPERATION_ITEM_UID).create({
              data: {
                operation: operationDocumentId,
                targetDocumentId: doc.documentId,
                locale: entryLocale,
                batchIndex,
                itemStatus: 'pending',
                sourceUpdatedAt: doc.updatedAt || null,
              },
            });
            try {
              await svc('snapshot').createForItem({
                operationItemDocumentId: item.documentId,
                contentTypeUid: plan.contentTypeUid,
                targetDocumentId: doc.documentId,
                locale: entryLocale,
                fieldPath: plan.fieldPath,
                beforeValue: before,
                sourceUpdatedAt: doc.updatedAt,
                parentDoc: doc,
              });
              await strapi.documents(plan.contentTypeUid).update({
                documentId: doc.documentId,
                ...documentQueryLocale(entryLocale),
                data: patch,
              });
              const afterDoc = await strapi.documents(plan.contentTypeUid).findOne({
                documentId: doc.documentId,
                ...documentQueryLocale(entryLocale),
                status: plan.statusScope || 'draft',
              });
              await strapi.documents(OPERATION_ITEM_UID).update({
                documentId: item.documentId,
                data: {
                  itemStatus: 'success',
                  appliedUpdatedAt: afterDoc?.updatedAt || null,
                },
              });
            } catch (err) {
              await strapi.documents(OPERATION_ITEM_UID).update({
                documentId: item.documentId,
                data: { itemStatus: 'failed', errorCode: 'EXECUTE_FAILED', errorMessage: String(err.message).slice(0, 500) },
              });
            }
          }
        });

        const refreshed = await strapi.documents(OPERATION_UID).findOne({ documentId: operationDocumentId });
        const batchItems = await strapi.documents(OPERATION_ITEM_UID).findMany({
          filters: { operation: { documentId: { $eq: operationDocumentId } }, batchIndex: { $eq: batchIndex } },
          limit: batchSize * 2,
        });
        await svc('operation').updateByDocumentId(operationDocumentId, {
          processedCount: (refreshed.processedCount || 0) + batchItems.length,
          successCount: (refreshed.successCount || 0) + batchItems.filter((i) => i.itemStatus === 'success').length,
          failureCount: (refreshed.failureCount || 0) + batchItems.filter((i) => i.itemStatus === 'failed').length,
          lastBatchIndex: batchIndex,
          heartbeatAt: new Date().toISOString(),
        });
        start += batchSize;
      }

      const finalOp = await strapi.documents(OPERATION_UID).findOne({ documentId: operationDocumentId });
      const terminal =
        finalOp.failureCount > 0 ? (finalOp.successCount > 0 ? 'partially_failed' : 'failed') : 'completed';
      await svc('operation').updateByDocumentId(operationDocumentId, {
        status: terminal,
        finishedAt: new Date().toISOString(),
      });
      await svc('audit').log({
        eventType: 'operation.executed',
        operationDocumentId,
        adminUserId: finalOp.adminUserId,
        metadata: { status: terminal },
      });
    },
  };
};