'use strict';

const { ALLOWED_FILTER_OPS } = require('../utils/constants');

function validateNode(node, depth) {
  if (depth > 4) throw new Error('Filter exceeds maximum nesting depth');
  if (!node || typeof node !== 'object' || Array.isArray(node)) throw new Error('Invalid filter');
  for (const [key, value] of Object.entries(node)) {
    if (['$and', '$or'].includes(key)) {
      if (!Array.isArray(value)) throw new Error(`${key} requires array`);
      value.forEach((c) => validateNode(c, depth + 1));
      continue;
    }
    if (key.startsWith('$') && !ALLOWED_FILTER_OPS.has(key)) throw new Error(`Operator not allowed: ${key}`);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const op of Object.keys(value)) {
        if (op.startsWith('$') && !ALLOWED_FILTER_OPS.has(op)) throw new Error(`Operator not allowed: ${op}`);
      }
    }
  }
}

module.exports = () => ({
  validateFilter(filter) {
    if (!filter || Object.keys(filter).length === 0) return {};
    validateNode(filter, 0);
    return filter;
  },
});