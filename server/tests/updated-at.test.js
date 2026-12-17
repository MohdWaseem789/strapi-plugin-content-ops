'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { updatedAtMismatch } = require('../src/utils/updated-at');

describe('updated-at', () => {
  it('normalizes iso timestamps', () => {
    assert.equal(
      updatedAtMismatch('2024-01-01T00:00:00.000Z', '2024-01-01T00:00:00Z'),
      false
    );
    assert.equal(updatedAtMismatch('2024-01-01T00:00:00.000Z', '2024-01-02T00:00:00.000Z'), true);
  });
});