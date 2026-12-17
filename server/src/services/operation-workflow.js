'use strict';

const { isEncryptionReady } = require('../utils/crypto');

module.exports = ({ strapi }) => {
  const plugin = () => strapi.plugin('content-ops');
  return {
    async validateAndPersist(op, options = {}) {
      const result = await plugin().service('operationPayload').validateOperationRecord(op, options);
      if (result.errors.length) return { ok: false, ...result, status: op.status };
      await plugin().service('operation').updateByDocumentId(op.documentId, {
        status: 'validated',
        affectedTotal: result.estimatedAffected,
      });
      return { ok: true, status: 'validated', ...result };
    },

    async confirm(op) {
      const cfg = strapi.config.get('plugin::content-ops');
      const { plan, planHash } = plugin().service('planner').freezePlan(op);
      const needsApproval =
        cfg.approvalEnabled !== false && (op.affectedTotal || 0) > (cfg.maxCountBeforeConfirm || 500);
      const status = needsApproval ? 'awaiting_approval' : 'confirmed';
      const updated = await plugin().service('operation').updateByDocumentId(op.documentId, {
        status,
        plan,
        planHash,
        confirmedAt: new Date().toISOString(),
      });
      return { status: updated.status, planHash, needsApproval };
    },

    async queueExecution(op) {
      if (op.status !== 'confirmed') {
        throw new Error('Operation must be confirmed (and approved if required)');
      }
      if (!isEncryptionReady(strapi)) throw new Error('CONTENT_OPS_ENCRYPTION_KEY is required');
      return plugin().service('operation').updateByDocumentId(op.documentId, {
        status: 'queued',
        cancelRequested: false,
      });
    },

    async prepare(body, adminUserId, options = {}) {
      const op = await plugin().service('operation').createDraft(body, adminUserId);
      let current = await plugin().service('operation').findByPublicId(op.publicId);
      const validation = await this.validateAndPersist(current, options);
      if (!validation.ok) {
        return {
          publicId: op.publicId,
          ok: false,
          status: current.status,
          errors: validation.errors,
          estimatedAffected: 0,
          requiresExtraConfirmation: false,
          preview: null,
        };
      }

      current = await plugin().service('operation').findByPublicId(op.publicId);
      const plan = plugin().service('planner').buildPlan(current);
      const preview = await plugin().service('preview').previewPage(plan, current.contentTypeUid, {
        page: 1,
        pageSize: 25,
        knownTotal: validation.estimatedAffected,
      });
      await plugin().service('operation').updateByDocumentId(current.documentId, {
        status: 'previewed',
        affectedTotal: validation.estimatedAffected,
      });

      return {
        publicId: op.publicId,
        ok: true,
        status: 'previewed',
        errors: [],
        estimatedAffected: validation.estimatedAffected,
        requiresExtraConfirmation: validation.requiresExtraConfirmation,
        preview,
      };
    },

    async apply(op) {
      const fresh = await plugin().service('operation').findByPublicId(op.publicId);
      if (!['previewed', 'validated'].includes(fresh.status)) {
        throw new Error('Preview the operation before applying changes');
      }
      const confirmed = await this.confirm(fresh);
      if (confirmed.status === 'awaiting_approval') {
        return {
          publicId: fresh.publicId,
          status: 'awaiting_approval',
          needsApproval: true,
        };
      }
      const current = await plugin().service('operation').findByPublicId(op.publicId);
      const updated = await this.queueExecution(current);
      return {
        publicId: fresh.publicId,
        status: updated.status,
        needsApproval: false,
      };
    },

    async prepareScheduledRun(body, adminUserId) {
      await plugin().service('operationPayload').assertCreateBodyAsync(body);
      const op = await plugin().service('operation').createDraft(body, adminUserId);
      let current = await plugin().service('operation').findByPublicId(op.publicId);
      const validation = await this.validateAndPersist(current);
      if (!validation.ok) throw new Error(validation.errors.join('; '));

      current = await plugin().service('operation').findByPublicId(op.publicId);
      const plan = plugin().service('planner').buildPlan(current);
      const preview = await plugin().service('preview').previewPage(plan, current.contentTypeUid, { page: 1, pageSize: 1 });
      await plugin().service('operation').updateByDocumentId(current.documentId, {
        status: 'previewed',
        affectedTotal: preview.total,
      });

      current = await plugin().service('operation').findByPublicId(op.publicId);
      const confirmed = await this.confirm(current);
      if (confirmed.status === 'awaiting_approval') {
        throw new Error('Scheduled operation exceeds approval threshold and cannot run automatically');
      }

      current = await plugin().service('operation').findByPublicId(op.publicId);
      const queued = await this.queueExecution(current);
      return { publicId: op.publicId, status: queued.status };
    },
  };
};