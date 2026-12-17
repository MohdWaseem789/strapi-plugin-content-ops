'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { replaceTextInBlocks, extractBlocksTextPreview } = require('../src/utils/blocks-replace');

describe('blocks-replace', () => {
  it('replaces text inside blocks nodes', () => {
    const blocks = [
      {
        type: 'paragraph',
        children: [{ type: 'text', text: 'Hello Acme Corp' }],
      },
    ];
    const out = replaceTextInBlocks(blocks, { find: 'Acme', replace: 'NewCo' });
    assert.equal(out[0].children[0].text, 'Hello NewCo Corp');
  });

  it('extracts readable preview', () => {
    const blocks = [{ type: 'paragraph', children: [{ type: 'text', text: 'Alpha' }, { type: 'text', text: 'Beta' }] }];
    assert.equal(extractBlocksTextPreview(blocks), 'Alpha … Beta');
  });
});