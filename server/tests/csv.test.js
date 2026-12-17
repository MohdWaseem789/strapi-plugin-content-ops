'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const csv = require('../src/services/csv')();

describe('csv service', () => {
  it('parses rows with headers', () => {
    const text = 'documentId,locale,value\nabc,en,foo\n';
    const { headers, rows } = csv.parseCsv(text);
    assert.deepEqual(headers, ['documentId', 'locale', 'value']);
    assert.equal(rows[0].documentId, 'abc');
    assert.equal(rows[0].value, 'foo');
  });

  it('builds import row map', () => {
    const built = csv.rowsToImportParameters([{ documentId: 'a', locale: 'en', value: '1' }]);
    assert.equal(built.rowMap['a:en'].value, '1');
  });

  it('builds preview diff csv with metadata header', () => {
    const text = csv.previewDiffToCsv(
      [{ documentId: 'd1', locale: 'en', status: 'draft', fieldPath: 'title', before: 'a', after: 'b' }],
      { plan: { contentTypeUid: 'api::post.post', operationType: 'FIND_REPLACE' }, stats: { total: 1, included: 1 } }
    );
    assert.match(text, /# ContentOps preview diff export/);
    assert.match(text, /documentId,locale,status,fieldPath,before,after/);
    assert.match(text, /"d1"/);
  });
});