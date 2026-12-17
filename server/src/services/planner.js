'use strict';

const { hashPlan } = require('../utils/plan-hash');

module.exports = () => ({
  buildPlan(operation) {
    return {
      schemaVersion: 1,
      operationType: operation.operationType,
      contentTypeUid: operation.contentTypeUid,
      localeScope: operation.localeScope,
      statusScope: operation.statusScope,
      fieldPath: operation.fieldPath,
      filter: operation.filter || {},
      parameters: operation.parameters || {},
      draftOnly: true,
    };
  },
  freezePlan(operation) {
    const plan = this.buildPlan(operation);
    return { plan, planHash: hashPlan(plan) };
  },
});