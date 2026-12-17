'use strict';

const MAX_RELATION_IDS = 100;

module.exports = ({ strapi }) => ({
  async assertRelationTargets(op, { userAbility } = {}) {
    const field = strapi.plugin('content-ops').service('schemaAllowlist').getFieldMeta(op.contentTypeUid, op.fieldPath);
    if (field.kind !== 'relation') throw new Error('RELATION_SET requires a relation field');
    const ids = [...new Set(op.parameters?.documentIds || [])];
    if (!ids.length) throw new Error('At least one related documentId is required');
    if (ids.length > MAX_RELATION_IDS) throw new Error(`Maximum ${MAX_RELATION_IDS} relation targets per operation`);
    const target = field.target;
    if (!target?.startsWith('api::')) throw new Error('Relation target must be an api:: content type');
    if (userAbility) {
      const bridge = strapi.plugin('content-ops').service('permissionBridge');
      if (!bridge.canUpdateContentType(userAbility, target)) {
        throw new Error(`No permission to assign relations for ${target}`);
      }
    }
    for (const documentId of ids) {
      if (typeof documentId !== 'string' || documentId.length > 128) {
        throw new Error(`Invalid relation documentId: ${documentId}`);
      }
      const found = await strapi.documents(target).findMany({
        filters: { documentId: { $eq: documentId } },
        limit: 1,
      });
      if (!found?.length) throw new Error(`Related document not found: ${documentId} (${target})`);
    }
    return { target, ids };
  },
});