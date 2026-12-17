'use strict';

const { collectWritableFields } = require('../utils/schema-fields');

module.exports = ({ strapi }) => ({
  assertContentType(uid) {
    const model = strapi.contentTypes[uid];
    if (!model) throw new Error(`Unknown content type: ${uid}`);
    if (!uid.startsWith('api::')) throw new Error('Only api:: content types can be targeted');
    return model;
  },
  assertWritableField(uid, fieldPath) {
    const model = this.assertContentType(uid);
    const fields = collectWritableFields(model, strapi.components || {});
    const match = fields.find((f) => f.path === fieldPath);
    if (!match) throw new Error(`Field is not writable: ${fieldPath}`);
    return match;
  },
  getFieldMeta(uid, fieldPath) {
    return this.assertWritableField(uid, fieldPath);
  },
  listExplorerContentTypes() {
    return Object.values(strapi.contentTypes)
      .filter((ct) => ct.uid?.startsWith('api::'))
      .map((ct) => ({
        uid: ct.uid,
        displayName: ct.info?.displayName || ct.uid,
        kind: ct.kind,
        draftAndPublish: Boolean(ct.options?.draftAndPublish),
        writableFields: collectWritableFields(ct, strapi.components || {}),
      }));
  },
  suggestedOperationTypes(fieldMeta) {
    if (fieldMeta.kind === 'relation') return ['RELATION_SET'];
    if (fieldMeta.kind === 'media') return ['MEDIA_SET'];
    if (fieldMeta.kind === 'blocks') return ['FIND_REPLACE'];
    return ['FIND_REPLACE', 'BULK_SET', 'CSV_IMPORT'];
  },
});