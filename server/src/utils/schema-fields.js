'use strict';

const { DENY_FIELD_NAMES, DENY_FIELD_TYPES, SYSTEM_FIELD_NAMES } = require('./constants.js');

const SCALAR_TYPES = new Set([
  'string',
  'text',
  'email',
  'uid',
  'integer',
  'biginteger',
  'float',
  'decimal',
  'boolean',
  'date',
  'time',
  'datetime',
  'enumeration',
  'json',
]);

const REPEATABLE_INDEX_PREVIEW = 5;

function isWritableScalar(attr, name) {
  if (!attr || attr.private) return false;
  if (SYSTEM_FIELD_NAMES.has(name) || DENY_FIELD_NAMES.has(name)) return false;
  if (DENY_FIELD_TYPES.has(attr.type)) return false;
  return SCALAR_TYPES.has(attr.type);
}

function scalarEntry(path, type, kind = 'scalar') {
  return { path, type, writable: true, kind };
}

function walkComponentScalars(componentUid, componentsRegistry, prefix, depth, out) {
  if (depth > 4) return;
  const comp = componentsRegistry[componentUid];
  if (!comp?.attributes) return;
  for (const [name, attr] of Object.entries(comp.attributes)) {
    const path = prefix ? `${prefix}.${name}` : name;
    if (isWritableScalar(attr, name)) {
      out.push(scalarEntry(path, attr.type));
    } else if (attr.type === 'component' && !attr.repeatable) {
      walkComponentScalars(attr.component, componentsRegistry, path, depth + 1, out);
    }
  }
}

function walkRepeatableComponent(attr, componentsRegistry, arrayName, out) {
  const comp = componentsRegistry[attr.component];
  if (!comp?.attributes) return;
  for (const [fname, fattr] of Object.entries(comp.attributes)) {
    if (!isWritableScalar(fattr, fname)) continue;
    out.push(scalarEntry(`${arrayName}.*.${fname}`, fattr.type, 'repeatable'));
    for (let i = 0; i < REPEATABLE_INDEX_PREVIEW; i += 1) {
      out.push(scalarEntry(`${arrayName}.${i}.${fname}`, fattr.type, 'repeatable-index'));
    }
  }
}

function collectWritableFields(model, componentsRegistry = {}) {
  const out = [];
  for (const [name, attr] of Object.entries(model.attributes || {})) {
    if (isWritableScalar(attr, name)) {
      out.push(scalarEntry(name, attr.type));
    } else if (attr.type === 'component' && !attr.repeatable) {
      walkComponentScalars(attr.component, componentsRegistry, name, 1, out);
    } else if (attr.type === 'component' && attr.repeatable) {
      walkRepeatableComponent(attr, componentsRegistry, name, out);
    } else if (attr.type === 'dynamiczone' && Array.isArray(attr.components)) {
      for (const compUid of attr.components) {
        const comp = componentsRegistry[compUid];
        if (!comp?.attributes) continue;
        for (const [fname, fattr] of Object.entries(comp.attributes)) {
          if (isWritableScalar(fattr, fname)) {
            out.push(scalarEntry(`${name}@${compUid}.${fname}`, fattr.type, 'dynamiczone'));
          }
        }
      }
    } else if (attr.type === 'blocks') {
      out.push({
        path: name,
        type: 'blocks',
        writable: true,
        kind: 'blocks',
      });
    } else if (attr.type === 'media') {
      out.push({
        path: name,
        type: 'media',
        writable: true,
        kind: 'media',
        multiple: Boolean(attr.multiple),
      });
    } else if (attr.type === 'relation') {
      out.push({
        path: name,
        type: 'relation',
        writable: true,
        kind: 'relation',
        relation: attr.relation,
        target: attr.target,
      });
    }
  }
  return out;
}

module.exports = { collectWritableFields, isWritableScalar, SCALAR_TYPES };