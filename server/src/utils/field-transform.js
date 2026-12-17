'use strict';

const { parseFieldPath, getNested, setNested, componentMatches } = require('./field-path');

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function applyFindReplace(before, parameters) {
  if (before === null || before === undefined || typeof before !== 'string') return before;
  const { find, replace, matchMode = 'contains', caseSensitive = false } = parameters;
  if (!find) return before;
  if (matchMode === 'exact') {
    const cmp = caseSensitive ? before : before.toLowerCase();
    const needle = caseSensitive ? find : find.toLowerCase();
    return cmp === needle ? replace : before;
  }
  if (caseSensitive) return before.split(find).join(replace ?? '');
  return before.replace(new RegExp(escapeRegExp(find), 'gi'), replace ?? '');
}

function applyBulkSet(before, parameters) {
  const { value, onlyIfEmpty = false } = parameters;
  if (onlyIfEmpty && before !== null && before !== undefined && before !== '') return before;
  return value;
}

function computeScalarAfter(operationType, before, parameters) {
  if (operationType === 'FIND_REPLACE') return applyFindReplace(before, parameters);
  if (operationType === 'BULK_SET') return applyBulkSet(before, parameters);
  if (operationType === 'CSV_IMPORT') {
    const row = parameters._rowValue;
    return row !== undefined ? row.value : before;
  }
  return before;
}

function mapRepeatableValues(arr, innerPath) {
  if (!Array.isArray(arr)) return [];
  return arr.map((entry, index) => ({ index, value: getNested(entry, innerPath.split('.')) }));
}

function getTopLevelFieldValue(doc, fieldPath) {
  const parsed = parseFieldPath(fieldPath);
  if (parsed.kind === 'dynamiczone') {
    const blocks = doc[parsed.dzField];
    if (!Array.isArray(blocks)) return [];
    return blocks
      .map((block, index) => ({ index, value: getNested(block, parsed.innerPath) }))
      .filter((item) => componentMatches(blocks[item.index], parsed.componentUid));
  }
  if (parsed.kind === 'repeatable-wildcard') {
    return mapRepeatableValues(doc[parsed.arrayField], parsed.innerPath);
  }
  if (parsed.kind === 'nested') return getNested(doc, parsed.segments);
  if (parsed.kind === 'top') return doc[parsed.name];
  return undefined;
}

function formatFieldPreview(value, fieldMeta) {
  if (fieldMeta?.kind === 'blocks') {
    const { extractBlocksTextPreview } = require('./blocks-replace');
    return extractBlocksTextPreview(value);
  }
  if (Array.isArray(value)) {
    return value.map((v) => (v && typeof v === 'object' && 'value' in v ? v.value : v)).join(' | ');
  }
  if (value && typeof value === 'object') return JSON.stringify(value);
  return value;
}

function computeFieldAfter(operationType, before, parameters, fieldMeta) {
  if (operationType === 'FIND_REPLACE' && fieldMeta?.kind === 'blocks' && Array.isArray(before)) {
    const { replaceTextInBlocks } = require('./blocks-replace');
    return replaceTextInBlocks(before, parameters);
  }
  return computeScalarAfter(operationType, before, parameters);
}

function computeIndexedAfter(operationType, before, parameters, fieldMeta) {
  return before.map((item) => ({
    index: item.index,
    after: computeFieldAfter(operationType, item.value, parameters, fieldMeta),
  }));
}

function computeAfterValue(operationType, before, parameters, fieldMeta) {
  const parsed = parameters._parsedPath;
  if ((parsed?.kind === 'dynamiczone' || parsed?.kind === 'repeatable-wildcard') && Array.isArray(before)) {
    return computeIndexedAfter(operationType, before, parameters, fieldMeta);
  }
  return computeFieldAfter(operationType, before, parameters, fieldMeta);
}

function buildRelationPatch(fieldName, parameters) {
  const documentIds = parameters.documentIds || [];
  const mode = parameters.mode || 'set';
  const links = documentIds.map((documentId) => ({ documentId }));
  if (mode === 'connect') return { [fieldName]: { connect: links } };
  if (mode === 'disconnect') return { [fieldName]: { disconnect: links } };
  return { [fieldName]: { set: links } };
}

function buildMediaPatch(fieldName, parameters) {
  const { fileDocumentId, fileDocumentIds, clear = false } = parameters;
  if (clear) return { [fieldName]: null };
  if (fileDocumentIds?.length) return { [fieldName]: fileDocumentIds };
  if (fileDocumentId) return { [fieldName]: fileDocumentId };
  return { [fieldName]: null };
}

function applyIndexedArrayPatch(arrayField, arr, updates, innerPath) {
  const blocks = Array.isArray(arr) ? arr.map((b) => ({ ...b })) : [];
  const innerSegments = innerPath.split('.');
  for (const u of updates) {
    const block = blocks[u.index];
    if (!block) continue;
    setNested(block, innerSegments, u.after);
  }
  return { [arrayField]: blocks };
}

function buildUpdatePatch(fieldPath, afterValue, doc = {}) {
  if (fieldPath.includes('@')) {
    const parsed = parseFieldPath(fieldPath);
    return applyIndexedArrayPatch(parsed.dzField, doc[parsed.dzField], afterValue, parsed.innerPath);
  }
  const parsed = parseFieldPath(fieldPath);
  if (parsed.kind === 'repeatable-wildcard') {
    return applyIndexedArrayPatch(parsed.arrayField, doc[parsed.arrayField], afterValue, parsed.innerPath);
  }
  if (fieldPath.includes('.')) {
    const root = parsed.segments[0];
    if (Array.isArray(doc[root])) {
      const clone = doc[root].map((e) => ({ ...e }));
      setNested(clone, parsed.segments.slice(1), afterValue);
      return { [root]: clone };
    }
    const clone = { ...(doc[root] && typeof doc[root] === 'object' ? doc[root] : {}) };
    setNested(clone, parsed.segments.slice(1), afterValue);
    return { [root]: clone };
  }
  return { [fieldPath]: afterValue };
}

function applyCsvRowValue(parameters, doc) {
  const key = `${doc.documentId}:${doc.locale}`;
  const row = parameters.rowMap?.[key];
  return row ? { ...parameters, _rowValue: row } : parameters;
}

function fieldValuesEqual(before, after) {
  return JSON.stringify(before) === JSON.stringify(after);
}

function getReadPopulate(fieldPath) {
  const parsed = parseFieldPath(fieldPath);
  if (parsed.kind === 'dynamiczone') return [parsed.dzField];
  if (parsed.kind === 'repeatable-wildcard') return [parsed.arrayField];
  if (parsed.kind === 'nested') return [parsed.segments[0]];
  if (parsed.kind === 'top' && fieldPath.includes('.')) return [fieldPath.split('.')[0]];
  return [];
}

module.exports = {
  getTopLevelFieldValue,
  computeAfterValue,
  buildUpdatePatch,
  buildRelationPatch,
  buildMediaPatch,
  formatFieldPreview,
  applyCsvRowValue,
  fieldValuesEqual,
  getReadPopulate,
  parseFieldPath,
  applyFindReplace,
  applyBulkSet,
  computeFieldAfter,
};