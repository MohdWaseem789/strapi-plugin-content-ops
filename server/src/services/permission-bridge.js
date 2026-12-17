'use strict';

const CM_UPDATE = 'plugin::content-manager.explorer.update';

module.exports = ({ strapi }) => ({
  canUpdateContentType(userAbility, contentTypeUid) {
    const pm = strapi.service('admin::permission').createPermissionsManager({
      ability: userAbility,
      action: CM_UPDATE,
      model: contentTypeUid,
    });
    return Boolean(pm.isAllowed);
  },
});