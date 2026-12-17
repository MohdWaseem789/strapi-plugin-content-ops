const pluginPermissions = {
  access: [{ action: 'plugin::content-ops.access', subject: null }],
  read: [{ action: 'plugin::content-ops.read', subject: null }],
  execute: [{ action: 'plugin::content-ops.execute', subject: null }],
  rollback: [{ action: 'plugin::content-ops.rollback', subject: null }],
  export: [{ action: 'plugin::content-ops.export', subject: null }],
  approve: [{ action: 'plugin::content-ops.approve', subject: null }],
};

export default pluginPermissions;