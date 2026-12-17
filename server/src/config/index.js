'use strict';

const defaults = {
  batchSize: 25,
  maxPreviewLimit: 100,
  maxCountBeforeConfirm: 500,
  maxAffectedHardLimit: 10_000,
  maxPreviewExportRows: 10_000,
  snapshotRetentionDays: 90,
  rollbackWindowDays: 30,
  rateLimitPreviewPerMinute: 30,
  rateLimitExecutePerMinute: 5,
  staleRunningMinutes: 15,
  encryptionKey: null,
  keyVersion: 1,
  approvalEnabled: true,
  maxCsvImportRows: 5000,
  maxFilterJsonBytes: 64_000,
  maxCsvTextBytes: 2_000_000,
  requireSeparateApprover: true,
};

module.exports = {
  default: ({ env }) => ({
    ...defaults,
    encryptionKey: env('CONTENT_OPS_ENCRYPTION_KEY', defaults.encryptionKey),
  }),
  validator(config) {
    if (config.batchSize < 1 || config.batchSize > 200) {
      throw new Error('content-ops: batchSize must be between 1 and 200');
    }
  },
};