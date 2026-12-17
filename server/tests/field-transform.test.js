'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  applyFindReplace,
  applyBulkSet,
  computeAfterValue,
  buildUpdatePatch,
  parseFieldPath,
  fieldValuesEqual,
} = require('../src/utils/field-transform');

describe('field-transform', () => {
  it('find replace is case insensitive by default', () => {
    assert.equal(applyFindReplace('Hello WORLD', { find: 'world', replace: 'there' }), 'Hello there');
  });

  it('bulk set respects onlyIfEmpty', () => {
    assert.equal(applyBulkSet('keep', { value: 'new', onlyIfEmpty: true }), 'keep');
    assert.equal(applyBulkSet('', { value: 'new', onlyIfEmpty: true }), 'new');
  });

  it('updates repeatable wildcard fields', () => {
    const doc = { slides: [{ title: 'a' }, { title: 'b' }] };
    const path = 'slides.*.title';
    const before = [{ index: 0, value: 'a' }, { index: 1, value: 'b' }];
    const params = { _parsedPath: parseFieldPath(path) };
    const after = computeAfterValue('BULK_SET', before, { ...params, value: 'z' });
    const patch = buildUpdatePatch(path, after, doc);
    assert.equal(patch.slides[0].title, 'z');
    assert.equal(patch.slides[1].title, 'z');
  });

  it('compares structured values', () => {
    assert.equal(fieldValuesEqual([{ a: 1 }], [{ a: 1 }]), true);
    assert.equal(fieldValuesEqual([{ a: 1 }], [{ a: 2 }]), false);
  });
});