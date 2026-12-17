'use strict';

const { getClientIp } = require('./request');

function plugin(strapi) {
  return strapi.plugin('content-ops');
}

async function loadOperation(ctx, strapi) {
  const op = await plugin(strapi).service('operation').findByPublicId(ctx.params.publicId);
  if (!op) {
    ctx.notFound();
    return null;
  }
  return op;
}

function auditCtx(ctx, strapi) {
  return {
    adminUserId: ctx.state.user?.id,
    ip: getClientIp(ctx),
  };
}

module.exports = { loadOperation, auditCtx, plugin };