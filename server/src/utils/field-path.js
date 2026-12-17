'use strict';

/** Dynamic zone: `blocks@shared.rich-text.body` */
const DZ_PATH_RE = /^([^@]+)@([^.]+(?:\.[^.@]+)*)\.(.+)$/;
/** Repeatable component all indices: `slides.*.title` */
const REPEATABLE_WILD_RE = /^([^.*]+)\.\*\.(.+)$/;

function parseFieldPath(fieldPath) {
  if (!fieldPath || typeof fieldPath !== 'string') return { kind: 'invalid' };
  const dz = fieldPath.match(DZ_PATH_RE);
  if (dz) {
    return { kind: 'dynamiczone', dzField: dz[1], componentUid: dz[2], innerPath: dz[3] };
  }
  const rep = fieldPath.match(REPEATABLE_WILD_RE);
  if (rep) {
    return { kind: 'repeatable-wildcard', arrayField: rep[1], innerPath: rep[2] };
  }
  if (fieldPath.includes('.')) {
    return { kind: 'nested', segments: fieldPath.split('.') };
  }
  return { kind: 'top', name: fieldPath };
}

function getNested(obj, path) {
  if (path == null) return undefined;
  const segments = Array.isArray(path) ? path : String(path).split('.');
  return segments.reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

function setNested(clone, segments, value) {
  let cur = clone;
  for (let i = 0; i < segments.length - 1; i += 1) {
    const key = segments[i];
    if (Array.isArray(cur)) {
      const idx = Number(key);
      if (cur[idx] == null || typeof cur[idx] !== 'object') cur[idx] = {};
      cur = cur[idx];
      continue;
    }
    if (cur[key] == null || typeof cur[key] !== 'object') cur[key] = {};
    cur = cur[key];
  }
  const last = segments[segments.length - 1];
  if (Array.isArray(cur)) cur[Number(last)] = value;
  else cur[last] = value;
  return clone;
}

function componentMatches(block, componentUid) {
  const c = block?.__component;
  if (!c) return false;
  return c === componentUid || c.endsWith(`.${componentUid.split('.').pop()}`);
}

module.exports = {
  DZ_PATH_RE,
  REPEATABLE_WILD_RE,
  parseFieldPath,
  getNested,
  setNested,
  componentMatches,
};