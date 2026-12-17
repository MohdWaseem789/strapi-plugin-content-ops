'use strict';

const { assertMaxBytes } = require('../utils/request');

async function validateParameters(op, errors, strapi, options = {}) {
  if (op.operationType === 'FIND_REPLACE' && !op.parameters?.find) errors.push('parameters.find is required');
  if (op.operationType === 'BULK_SET' && op.parameters?.value === undefined) errors.push('parameters.value is required');
  if (op.operationType === 'RELATION_SET') {
    if (!Array.isArray(op.parameters?.documentIds)) errors.push('parameters.documentIds array is required');
    else {
      try {
        await strapi.plugin('content-ops').service('relationValidator').assertRelationTargets(op, options);
      } catch (e) {
        errors.push(e.message);
      }
    }
  }
  if (op.operationType === 'MEDIA_SET') {
    try {
      await strapi.plugin('content-ops').service('mediaValidator').assertMediaTargets(op);
    } catch (e) {
      errors.push(e.message);
    }
  }
  if (op.operationType === 'CSV_IMPORT' && !op.parameters?.rows?.length) errors.push('CSV rows are required');
}

module.exports = ({ strapi }) => ({
  assertCreateBody(body) {
    const cfg = strapi.config.get('plugin::content-ops');
    if (body.parameters?.csvText) {
      assertMaxBytes('CSV text', body.parameters.csvText, cfg.maxCsvTextBytes || 2_000_000);
    }
    if (body.filter) {
      assertMaxBytes('Filter JSON', JSON.stringify(body.filter), cfg.maxFilterJsonBytes || 64_000);
    }
    const allow = strapi.plugin('content-ops').service('schemaAllowlist');
    allow.assertContentType(body.contentTypeUid);
    allow.assertWritableField(body.contentTypeUid, body.fieldPath);
    strapi.plugin('content-ops').service('queryValidator').validateFilter(body.filter || {});
    return body;
  },

  async assertCreateBodyAsync(body, options = {}) {
    this.assertCreateBody(body);
    const errors = [];
    await validateParameters(
      {
        operationType: body.operationType,
        parameters: body.parameters,
        contentTypeUid: body.contentTypeUid,
        fieldPath: body.fieldPath,
      },
      errors,
      strapi,
      options
    );
    if (errors.length) throw new Error(errors.join('; '));
    return body;
  },

  async validateOperationRecord(op, options = {}) {
    const cfg = strapi.config.get('plugin::content-ops');
    const errors = [];
    try {
      strapi.plugin('content-ops').service('schemaAllowlist').assertWritableField(op.contentTypeUid, op.fieldPath);
      await validateParameters(op, errors, strapi, options);
    } catch (e) {
      errors.push(e.message);
    }
    let estimatedAffected = 0;
    if (!errors.length) {
      const plan = strapi.plugin('content-ops').service('planner').buildPlan(op);
      estimatedAffected = await strapi.plugin('content-ops').service('preview').countAffected(plan, op.contentTypeUid);
      if (estimatedAffected > cfg.maxAffectedHardLimit) {
        errors.push(`Exceeds hard limit ${cfg.maxAffectedHardLimit}`);
      }
    }
    return {
      errors,
      estimatedAffected,
      requiresExtraConfirmation: estimatedAffected > cfg.maxCountBeforeConfirm,
    };
  },
});