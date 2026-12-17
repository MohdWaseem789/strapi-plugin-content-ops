'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { assertMaxBytes } = require('../src/utils/request');

describe('request utils', () => {
  it('enforces max body size', () => {
    assert.throws(() => assertMaxBytes('filter', 'x'.repeat(100), 10));
    assert.doesNotThrow(() => assertMaxBytes('filter', 'ok', 10));
  });
});