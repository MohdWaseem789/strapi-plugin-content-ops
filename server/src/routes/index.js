'use strict';

const has = (actions) => [{ name: 'admin::hasPermissions', config: { actions } }];

module.exports = {
  admin: {
    type: 'admin',
    routes: [
      { method: 'GET', path: '/meta', handler: 'meta.get', config: { policies: has(['plugin::content-ops.access']) } },
      { method: 'GET', path: '/reports/overview', handler: 'report.overview', config: { policies: has(['plugin::content-ops.export']) } },
      {
        method: 'GET',
        path: '/explore/:contentTypeUid',
        handler: 'explore.browse',
        config: { policies: has(['plugin::content-ops.read']) },
      },
      {
        method: 'POST',
        path: '/operations',
        handler: 'operation.create',
        config: { policies: [...has(['plugin::content-ops.read']), 'plugin::content-ops.can-update-target'] },
      },
      {
        method: 'POST',
        path: '/operations/prepare',
        handler: 'operation.prepare',
        config: {
          policies: [
            ...has(['plugin::content-ops.read']),
            'plugin::content-ops.can-update-target',
            'plugin::content-ops.rate-limit-preview',
          ],
        },
      },
      {
        method: 'POST',
        path: '/operations/preview-export',
        handler: 'operation.previewExportDry',
        config: {
          policies: [
            ...has(['plugin::content-ops.export']),
            'plugin::content-ops.can-update-target',
            'plugin::content-ops.rate-limit-preview',
          ],
        },
      },
      {
        method: 'POST',
        path: '/operations/:publicId/apply',
        handler: 'operation.apply',
        config: {
          policies: [
            ...has(['plugin::content-ops.execute']),
            'plugin::content-ops.can-update-target',
            'plugin::content-ops.rate-limit-execute',
          ],
        },
      },
      { method: 'GET', path: '/operations', handler: 'operation.find', config: { policies: has(['plugin::content-ops.access']) } },
      { method: 'GET', path: '/operations/:publicId', handler: 'operation.findOne', config: { policies: has(['plugin::content-ops.read']) } },
      { method: 'GET', path: '/operations/:publicId/report', handler: 'report.operation', config: { policies: has(['plugin::content-ops.export']) } },
      { method: 'POST', path: '/operations/:publicId/validate', handler: 'operation.validateOp', config: { policies: has(['plugin::content-ops.read']) } },
      {
        method: 'POST',
        path: '/operations/:publicId/preview',
        handler: 'operation.preview',
        config: { policies: [...has(['plugin::content-ops.read']), 'plugin::content-ops.rate-limit-preview'] },
      },
      {
        method: 'POST',
        path: '/operations/:publicId/confirm',
        handler: 'operation.confirm',
        config: { policies: [...has(['plugin::content-ops.execute']), 'plugin::content-ops.can-update-target'] },
      },
      {
        method: 'POST',
        path: '/operations/:publicId/approve',
        handler: 'operation.approve',
        config: { policies: has(['plugin::content-ops.approve']) },
      },
      {
        method: 'POST',
        path: '/operations/:publicId/execute',
        handler: 'operation.execute',
        config: {
          policies: [
            ...has(['plugin::content-ops.execute']),
            'plugin::content-ops.can-update-target',
            'plugin::content-ops.rate-limit-execute',
          ],
        },
      },
      { method: 'GET', path: '/operations/:publicId/status', handler: 'operation.status', config: { policies: has(['plugin::content-ops.read']) } },
      {
        method: 'GET',
        path: '/operations/:publicId/items',
        handler: 'operation.listItems',
        config: { policies: has(['plugin::content-ops.read']) },
      },
      { method: 'POST', path: '/operations/:publicId/cancel', handler: 'operation.cancel', config: { policies: has(['plugin::content-ops.execute']) } },
      {
        method: 'POST',
        path: '/operations/:publicId/rollback',
        handler: 'operation.rollback',
        config: { policies: [...has(['plugin::content-ops.rollback']), 'plugin::content-ops.can-update-target'] },
      },
      {
        method: 'GET',
        path: '/operations/:publicId/export',
        handler: 'operation.exportReport',
        config: { policies: has(['plugin::content-ops.export']) },
      },
      {
        method: 'GET',
        path: '/operations/:publicId/preview-export',
        handler: 'operation.previewExport',
        config: {
          policies: [
            ...has(['plugin::content-ops.export']),
            'plugin::content-ops.can-update-target',
            'plugin::content-ops.rate-limit-preview',
          ],
        },
      },
      {
        method: 'POST',
        path: '/operations/parse-csv',
        handler: 'operation.parseCsv',
        config: { policies: has(['plugin::content-ops.read']) },
      },
      { method: 'GET', path: '/templates', handler: 'template.find', config: { policies: has(['plugin::content-ops.read']) } },
      {
        method: 'GET',
        path: '/templates/export',
        handler: 'template.exportPack',
        config: { policies: has(['plugin::content-ops.export']) },
      },
      {
        method: 'POST',
        path: '/templates/import',
        handler: 'template.importPack',
        config: { policies: has(['plugin::content-ops.execute']) },
      },
      {
        method: 'POST',
        path: '/templates',
        handler: 'template.create',
        config: { policies: has(['plugin::content-ops.execute']) },
      },
      {
        method: 'DELETE',
        path: '/templates/:documentId',
        handler: 'template.remove',
        config: { policies: has(['plugin::content-ops.execute']) },
      },
      { method: 'GET', path: '/schedules', handler: 'schedule.find', config: { policies: has(['plugin::content-ops.read']) } },
      {
        method: 'POST',
        path: '/schedules',
        handler: 'schedule.create',
        config: { policies: has(['plugin::content-ops.execute']) },
      },
      {
        method: 'POST',
        path: '/schedules/:documentId/cancel',
        handler: 'schedule.cancel',
        config: { policies: has(['plugin::content-ops.execute']) },
      },
    ],
  },
};