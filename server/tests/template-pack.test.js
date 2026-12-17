'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

describe('template pack', () => {
  it('exports and normalizes a portable template pack', async () => {
    const template = require('../src/services/template')({
      strapi: {
        plugin: () => ({
          service: () => ({
            async assertCreateBodyAsync() {},
          }),
        }),
        documents: () => ({
          findMany: async () => [],
          create: async ({ data }) => ({ documentId: 'new', ...data }),
        }),
      },
    });

    const pack = template.exportPack([
      {
        name: 'Rebrand title',
        operationType: 'FIND_REPLACE',
        contentTypeUid: 'api::article.article',
        localeScope: '*',
        statusScope: 'draft',
        fieldPath: 'title',
        filter: {},
        parameters: { find: 'Acme', replace: 'NewCo' },
      },
    ]);

    assert.equal(pack.contentOpsTemplatePack, '1.0');
    assert.equal(pack.templates.length, 1);
    assert.equal(template.normalizeImportPack(pack).length, 1);
  });
});