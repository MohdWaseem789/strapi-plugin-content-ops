'use strict';

const { SNAPSHOT_UID } = require('../utils/constants');
const { encryptJson, decryptJson } = require('../utils/crypto');
const { parseFieldPath } = require('../utils/field-path');

function snapshotStorage(fieldPath, beforeValue, doc) {
  const parsed = parseFieldPath(fieldPath);
  if (parsed.kind === 'dynamiczone') {
    return {
      storageKind: 'dz-field',
      fieldPath,
      fields: { [parsed.dzField]: doc?.[parsed.dzField] ? JSON.parse(JSON.stringify(doc[parsed.dzField])) : beforeValue },
      meta: {},
    };
  }
  if (parsed.kind === 'repeatable-wildcard') {
    return {
      storageKind: 'repeatable-array',
      fieldPath,
      fields: {
        [parsed.arrayField]: doc?.[parsed.arrayField] ? JSON.parse(JSON.stringify(doc[parsed.arrayField])) : beforeValue,
      },
      meta: {},
    };
  }
  if (parsed.kind === 'nested') {
    const root = parsed.segments[0];
    const rootVal = doc?.[root];
    const storageKind = Array.isArray(rootVal) ? 'repeatable-array' : 'component-root';
    return {
      storageKind,
      fieldPath,
      fields: { [root]: rootVal ? JSON.parse(JSON.stringify(rootVal)) : beforeValue },
      meta: {},
    };
  }
  return {
    storageKind: 'scalar',
    fieldPath,
    fields: { [fieldPath]: beforeValue },
    meta: {},
  };
}

module.exports = ({ strapi }) => ({
  async createForItem({
    operationItemDocumentId,
    contentTypeUid,
    targetDocumentId,
    locale,
    fieldPath,
    beforeValue,
    sourceUpdatedAt,
    parentDoc,
  }) {
    const cfg = strapi.config.get('plugin::content-ops');
    const storage = snapshotStorage(fieldPath, beforeValue, parentDoc);
    const payload = { ...storage, meta: { ...storage.meta, sourceUpdatedAt } };
    const enc = encryptJson(cfg.encryptionKey, payload);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (cfg.snapshotRetentionDays || 90));
    return strapi.documents(SNAPSHOT_UID).create({
      data: {
        operationItem: operationItemDocumentId,
        contentTypeUid,
        targetDocumentId,
        locale,
        ciphertext: enc.ciphertext,
        iv: enc.iv,
        authTag: enc.authTag,
        keyVersion: cfg.keyVersion || 1,
        expiresAt,
      },
    });
  },
  decryptSnapshot(row) {
    return decryptJson(strapi.config.get('plugin::content-ops').encryptionKey, row);
  },
  toRollbackPatch(payload) {
    if (['dz-field', 'component-root', 'repeatable-array'].includes(payload.storageKind)) {
      return payload.fields;
    }
    return { [payload.fieldPath]: payload.fields[payload.fieldPath] };
  },
});