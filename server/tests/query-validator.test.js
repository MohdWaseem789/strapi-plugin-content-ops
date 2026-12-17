'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const queryValidator = require('../src/services/query-validator')();

describe('query-validator', () => {
  it('accepts allowed operators', () => {
    assert.doesNotThrow(() =>
      queryValidator.validateFilter({ title: { $containsi: 'hello' } })
    );
  });

  it('rejects disallowed operators', () => {
    assert.throws(() => queryValidator.validateFilter({ $where: '1=1' }));
  });
});