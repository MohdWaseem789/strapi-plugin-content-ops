'use strict';

module.exports = async (ctx, _c, { strapi }) => {
  const id = ctx.state.user?.id;
  if (!id) return false;
  try {
    strapi.plugin('content-ops').service('rateLimit').assertExecuteLimit(id);
    return true;
  } catch {
    return false;
  }
};