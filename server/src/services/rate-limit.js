'use strict';

const buckets = new Map();

function take(key, limit) {
  const now = Date.now();
  const e = buckets.get(key) || { count: 0, resetAt: now + 60_000 };
  if (now > e.resetAt) {
    e.count = 0;
    e.resetAt = now + 60_000;
  }
  e.count += 1;
  buckets.set(key, e);
  return e.count <= limit;
}

module.exports = ({ strapi }) => ({
  assertPreviewLimit(adminUserId) {
    const cfg = strapi.config.get('plugin::content-ops');
    if (!take(`preview:${adminUserId}`, cfg.rateLimitPreviewPerMinute || 30)) {
      const err = new Error('Preview rate limit exceeded');
      err.status = 429;
      throw err;
    }
  },
  assertExecuteLimit(adminUserId) {
    const cfg = strapi.config.get('plugin::content-ops');
    if (!take(`execute:${adminUserId}`, cfg.rateLimitExecutePerMinute || 5)) {
      const err = new Error('Execute rate limit exceeded');
      err.status = 429;
      throw err;
    }
  },
});