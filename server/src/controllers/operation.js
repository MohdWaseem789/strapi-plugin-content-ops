'use strict';

const { OPERATION_ITEM_UID } = require('../utils/constants');
const { loadOperation, auditCtx, plugin } = require('../utils/controller-context');
const { assertMaxBytes } = require('../utils/request');

module.exports = ({ strapi }) => ({
  async create(ctx) {
    const body = ctx.request.body || {};
    const audit = auditCtx(ctx, strapi);
    try {
      await plugin(strapi).service('operationPayload').assertCreateBodyAsync(body, {
        userAbility: ctx.state.userAbility,
      });
    } catch (e) {
      return ctx.badRequest(e.message);
    }
    const op = await plugin(strapi).service('operation').createDraft(body, audit.adminUserId);
    await plugin(strapi).service('audit').log({
      eventType: 'operation.created',
      operationDocumentId: op.documentId,
      adminUserId: audit.adminUserId,
      ip: audit.ip,
    });
    ctx.status = 201;
    ctx.body = { publicId: op.publicId, status: op.status };
  },

  async prepare(ctx) {
    const body = ctx.request.body || {};
    const audit = auditCtx(ctx, strapi);
    try {
      await plugin(strapi).service('operationPayload').assertCreateBodyAsync(body, {
        userAbility: ctx.state.userAbility,
      });
    } catch (e) {
      return ctx.badRequest(e.message);
    }
    try {
      plugin(strapi).service('rateLimit').assertPreviewLimit(ctx.state.user.id);
    } catch (e) {
      ctx.status = e.status || 429;
      ctx.body = { error: e.message };
      return;
    }
    const result = await plugin(strapi).service('operationWorkflow').prepare(body, audit.adminUserId, {
      userAbility: ctx.state.userAbility,
    });
    await plugin(strapi).service('audit').log({
      eventType: 'operation.prepared',
      operationDocumentId: (await plugin(strapi).service('operation').findByPublicId(result.publicId)).documentId,
      adminUserId: audit.adminUserId,
      ip: audit.ip,
    });
    ctx.status = 201;
    ctx.body = result;
  },

  async apply(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    try {
      plugin(strapi).service('rateLimit').assertExecuteLimit(ctx.state.user.id);
    } catch (e) {
      ctx.status = e.status || 429;
      ctx.body = { error: e.message };
      return;
    }
    const audit = auditCtx(ctx, strapi);
    try {
      const result = await plugin(strapi).service('operationWorkflow').apply(op);
      await plugin(strapi).service('audit').log({
        eventType: result.needsApproval ? 'operation.awaiting_approval' : 'operation.queued',
        operationDocumentId: op.documentId,
        adminUserId: audit.adminUserId,
        ip: audit.ip,
      });
      ctx.status = result.needsApproval ? 200 : 202;
      ctx.body = result;
    } catch (e) {
      return ctx.badRequest(e.message);
    }
  },

  async validateOp(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    const result = await plugin(strapi).service('operationWorkflow').validateAndPersist(op, {
      userAbility: ctx.state.userAbility,
    });
    if (!result.ok) {
      ctx.body = {
        status: op.status,
        errors: result.errors,
        warnings: [],
        estimatedAffected: 0,
        requiresExtraConfirmation: false,
      };
      return;
    }
    ctx.body = {
      status: result.status,
      errors: [],
      warnings: [],
      estimatedAffected: result.estimatedAffected,
      requiresExtraConfirmation: result.requiresExtraConfirmation,
    };
  },

  async preview(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    try {
      plugin(strapi).service('rateLimit').assertPreviewLimit(ctx.state.user.id);
    } catch (e) {
      ctx.status = e.status || 429;
      ctx.body = { error: e.message };
      return;
    }
    const plan = plugin(strapi).service('planner').buildPlan(op);
    const body = ctx.request.body || {};
    const result = await plugin(strapi).service('preview').previewPage(plan, op.contentTypeUid, {
      ...body,
      knownTotal: op.affectedTotal,
    });
    await plugin(strapi).service('operation').updateByDocumentId(op.documentId, {
      status: 'previewed',
      affectedTotal: result.total,
    });
    ctx.body = { status: 'previewed', ...result };
  },

  async confirm(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    ctx.body = { publicId: op.publicId, ...(await plugin(strapi).service('operationWorkflow').confirm(op)) };
  },

  async approve(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    if (op.status !== 'awaiting_approval') return ctx.badRequest('Operation is not awaiting approval');
    const audit = auditCtx(ctx, strapi);
    const cfg = strapi.config.get('plugin::content-ops');
    if (cfg.requireSeparateApprover && op.adminUserId === audit.adminUserId) {
      return ctx.badRequest('A different administrator must approve this operation');
    }
    const updated = await plugin(strapi).service('operation').updateByDocumentId(op.documentId, {
      status: 'confirmed',
      approvedByAdminUserId: audit.adminUserId,
    });
    await plugin(strapi).service('audit').log({
      eventType: 'operation.approved',
      operationDocumentId: op.documentId,
      adminUserId: audit.adminUserId,
      ip: audit.ip,
    });
    ctx.body = { publicId: op.publicId, status: updated.status };
  },

  async execute(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    try {
      const updated = await plugin(strapi).service('operationWorkflow').queueExecution(op);
      ctx.status = 202;
      ctx.body = { publicId: op.publicId, status: updated.status };
    } catch (e) {
      return ctx.badRequest(e.message);
    }
  },

  async status(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    ctx.body = {
      status: op.status,
      processedCount: op.processedCount || 0,
      successCount: op.successCount || 0,
      failureCount: op.failureCount || 0,
      affectedTotal: op.affectedTotal,
      lastBatchIndex: op.lastBatchIndex,
      cancelRequested: op.cancelRequested,
    };
  },

  async cancel(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    await plugin(strapi).service('operation').updateByDocumentId(op.documentId, { cancelRequested: true });
    ctx.body = { publicId: op.publicId, cancelRequested: true };
  },

  async find(ctx) {
    const { rows, page, pageSize } = await plugin(strapi).service('operation').list(ctx.query);
    ctx.body = { page, pageSize, results: rows };
  },

  async findOne(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    ctx.body = op;
  },

  async listItems(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    const itemStatus = ctx.query.itemStatus || 'success';
    const items = await strapi.documents(OPERATION_ITEM_UID).findMany({
      filters: {
        operation: { documentId: { $eq: op.documentId } },
        ...(itemStatus ? { itemStatus: { $eq: itemStatus } } : {}),
      },
      limit: 10000,
    });
    ctx.body = {
      results: items.map((i) => ({
        itemDocumentId: i.documentId,
        targetDocumentId: i.targetDocumentId,
        locale: i.locale,
        itemStatus: i.itemStatus,
        batchIndex: i.batchIndex,
      })),
    };
  },

  async rollback(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    const audit = auditCtx(ctx, strapi);
    const body = ctx.request.body || {};
    try {
      ctx.body = {
        publicId: op.publicId,
        ...(await plugin(strapi).service('rollback').rollback(
          op.documentId,
          { force: Boolean(body.force), documentIds: body.documentIds },
          audit.adminUserId
        )),
      };
    } catch (e) {
      if (e.status === 409) {
        ctx.status = 409;
        ctx.body = { error: e.message, details: e.details };
        return;
      }
      return ctx.badRequest(e.message);
    }
  },

  async previewExport(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    if (!['previewed', 'validated', 'confirmed', 'awaiting_approval'].includes(op.status)) {
      return ctx.badRequest('Preview the operation before exporting a diff');
    }
    try {
      plugin(strapi).service('rateLimit').assertPreviewLimit(ctx.state.user.id);
    } catch (e) {
      ctx.status = e.status || 429;
      ctx.body = { error: e.message };
      return;
    }
    const plan = plugin(strapi).service('planner').buildPlan(op);
    const onlyChanged = ctx.query.onlyChanged !== 'false';
    try {
      const { csv } = await plugin(strapi).service('preview').exportDiffCsv(plan, op.contentTypeUid, {
        onlyChanged,
        operationMeta: { label: op.label, publicId: op.publicId },
      });
      ctx.set('Content-Type', 'text/csv; charset=utf-8');
      ctx.set('Content-Disposition', `attachment; filename="content-ops-diff-${op.publicId}.csv"`);
      ctx.body = csv;
    } catch (e) {
      if (e.status === 413) {
        ctx.status = 413;
        ctx.body = { error: e.message };
        return;
      }
      return ctx.badRequest(e.message);
    }
  },

  async previewExportDry(ctx) {
    const body = ctx.request.body || {};
    try {
      await plugin(strapi).service('operationPayload').assertCreateBodyAsync(body, {
        userAbility: ctx.state.userAbility,
      });
    } catch (e) {
      return ctx.badRequest(e.message);
    }
    try {
      plugin(strapi).service('rateLimit').assertPreviewLimit(ctx.state.user.id);
    } catch (e) {
      ctx.status = e.status || 429;
      ctx.body = { error: e.message };
      return;
    }
    const plan = plugin(strapi).service('planner').buildPlan(body);
    const onlyChanged = ctx.query.onlyChanged !== 'false';
    try {
      const { csv, stats } = await plugin(strapi).service('preview').exportDiffCsv(plan, body.contentTypeUid, {
        onlyChanged,
        operationMeta: { label: body.label },
      });
      if (ctx.query.format === 'json') {
        ctx.body = { stats, csv };
        return;
      }
      ctx.set('Content-Type', 'text/csv; charset=utf-8');
      ctx.set('Content-Disposition', 'attachment; filename="content-ops-preview-diff.csv"');
      ctx.body = csv;
    } catch (e) {
      if (e.status === 413) {
        ctx.status = 413;
        ctx.body = { error: e.message };
        return;
      }
      return ctx.badRequest(e.message);
    }
  },

  async exportReport(ctx) {
    const op = await loadOperation(ctx, strapi);
    if (!op) return;
    const items = await strapi.documents(OPERATION_ITEM_UID).findMany({
      filters: { operation: { documentId: { $eq: op.documentId } } },
      limit: 10000,
    });
    if (ctx.query.format === 'csv') {
      const csv = plugin(strapi).service('csv').itemsToCsv(items);
      ctx.set('Content-Type', 'text/csv');
      ctx.set('Content-Disposition', `attachment; filename="content-ops-${op.publicId}.csv"`);
      ctx.body = csv;
      return;
    }
    ctx.body = await plugin(strapi).service('reporting').operationReport(op.publicId);
  },

  async parseCsv(ctx) {
    const { csvText } = ctx.request.body || {};
    if (!csvText) return ctx.badRequest('csvText required');
    const cfg = strapi.config.get('plugin::content-ops');
    try {
      assertMaxBytes('CSV text', csvText, cfg.maxCsvTextBytes || 2_000_000);
    } catch (e) {
      return ctx.badRequest(e.message);
    }
    const { headers, rows } = plugin(strapi).service('csv').parseCsv(csvText);
    const built = plugin(strapi).service('csv').rowsToImportParameters(rows);
    ctx.body = { headers, rows, importParameters: built };
  },
});