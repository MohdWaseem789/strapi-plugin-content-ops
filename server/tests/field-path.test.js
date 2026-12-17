'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { parseFieldPath, getNested, REPEATABLE_WILD_RE } = require('../src/utils/field-path');

describe('field-path', () => {
  it('parses dynamic zone paths', () => {
    const p = parseFieldPath('blocks@shared.rich-text.body');
    assert.equal(p.kind, 'dynamiczone');
    assert.equal(p.dzField, 'blocks');
    assert.equal(p.componentUid, 'shared.rich-text');
    assert.equal(p.innerPath, 'body');
  });

  it('parses repeatable wildcard paths', () => {
    const p = parseFieldPath('slides.*.title');
    assert.equal(p.kind, 'repeatable-wildcard');
    assert.equal(p.arrayField, 'slides');
    assert.equal(p.innerPath, 'title');
    assert.match('slides.*.title', REPEATABLE_WILD_RE);
  });

  it('reads nested values', () => {
    assert.equal(getNested({ seo: { title: 'x' } }, ['seo', 'title']), 'x');
    assert.equal(getNested({ items: [{ n: 1 }] }, ['items', '0', 'n']), 1);
  });
});