'use strict';

function getClientIp(ctx) {
  const forwarded = ctx.request.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) {
    return forwarded.split(',')[0].trim();
  }
  return ctx.request.ip || ctx.ip || null;
}

function byteLength(value) {
  return Buffer.byteLength(String(value ?? ''), 'utf8');
}

function assertMaxBytes(label, value, maxBytes) {
  const len = byteLength(value);
  if (len > maxBytes) {
    throw new Error(`${label} exceeds maximum size (${maxBytes} bytes)`);
  }
}

module.exports = { getClientIp, assertMaxBytes, byteLength };