'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { collectWritableFields } = require('../src/utils/schema-fields');

describe('schema-fields', () => {
  it('collects scalar, media, and repeatable paths', () => {
    const model = {
      attributes: {
        title: { type: 'string' },
        cover: { type: 'media', multiple: false },
        slides: { type: 'component', repeatable: true, component: 'shared.slide' },
      },
    };
    const components = {
      'shared.slide': { attributes: { caption: { type: 'string' } } },
    };
    const fields = collectWritableFields(model, components);
    const paths = fields.map((f) => f.path);
    assert.ok(paths.includes('title'));
    assert.ok(paths.includes('cover'));
    assert.ok(paths.includes('slides.*.caption'));
    assert.ok(fields.find((f) => f.path === 'cover').kind === 'media');
  });
});