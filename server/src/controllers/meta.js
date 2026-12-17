'use strict';

const { isEncryptionReady } = require('../utils/crypto');

function listLocales(strapi) {
  try {
    const codes = strapi.plugin('i18n')?.service('locales')?.getLocales?.();
    if (Array.isArray(codes) && codes.length) {
      return codes.map((l) => (typeof l === 'string' ? l : l.code)).filter(Boolean);
    }
  } catch {
    /* i18n optional */
  }
  return ['en'];
}

module.exports = ({ strapi }) => ({
  async get(ctx) {
    const cfg = strapi.config.get('plugin::content-ops');
    ctx.body = {
      contentTypes: strapi.plugin('content-ops').service('schemaAllowlist').listExplorerContentTypes(),
      locales: listLocales(strapi),
      limits: {
        maxPreviewLimit: cfg.maxPreviewLimit,
        maxCountBeforeConfirm: cfg.maxCountBeforeConfirm,
        maxAffectedHardLimit: cfg.maxAffectedHardLimit,
        batchSize: cfg.batchSize,
        maxCsvImportRows: cfg.maxCsvImportRows,
        maxFilterJsonBytes: cfg.maxFilterJsonBytes,
        maxCsvTextBytes: cfg.maxCsvTextBytes,
        maxPreviewExportRows: cfg.maxPreviewExportRows ?? cfg.maxAffectedHardLimit,
      },
      features: {
        encryptionReady: isEncryptionReady(strapi),
        approvalEnabled: cfg.approvalEnabled !== false,
        previewDiffExport: true,
        blocksFindReplace: true,
      },
      operationTypes: ['FIND_REPLACE', 'BULK_SET', 'CSV_IMPORT', 'RELATION_SET', 'MEDIA_SET'],
    };
  },
});