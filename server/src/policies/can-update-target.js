'use strict';

module.exports = async (ctx, _c, { strapi }) => {
  const { userAbility } = ctx.state;
  if (!userAbility) return false;
  const op = ctx.params?.publicId
    ? await strapi.plugin('content-ops').service('operation').findByPublicId(ctx.params.publicId)
    : null;
  const uid = op?.contentTypeUid || ctx.request.body?.contentTypeUid;
  if (!uid) return true;
  return strapi.plugin('content-ops').service('permissionBridge').canUpdateContentType(userAbility, uid);
};