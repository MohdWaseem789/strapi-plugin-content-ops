'use strict';

module.exports = ({ strapi }) => ({
  async assertMediaTargets(op) {
    const field = strapi.plugin('content-ops').service('schemaAllowlist').getFieldMeta(op.contentTypeUid, op.fieldPath);
    if (field.kind !== 'media') throw new Error('MEDIA_SET requires a media field');
    const { fileDocumentId, fileDocumentIds, clear } = op.parameters || {};
    if (clear) return { field };
    const ids = fileDocumentIds?.length ? fileDocumentIds : fileDocumentId ? [fileDocumentId] : [];
    if (!ids.length) throw new Error('fileDocumentId or fileDocumentIds required (or clear: true)');
    if (field.multiple === false && ids.length > 1) throw new Error('Media field accepts a single file');
    for (const id of ids) {
      const rows = await strapi.documents('plugin::upload.file').findMany({
        filters: { documentId: { $eq: id } },
        limit: 1,
      });
      if (!rows?.length) throw new Error(`Upload file not found: ${id}`);
    }
    return { field, ids };
  },
});