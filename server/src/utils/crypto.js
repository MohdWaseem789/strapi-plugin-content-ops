'use strict';

const crypto = require('crypto');
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

function resolveKey(rawKey) {
  if (!rawKey || typeof rawKey !== 'string') return null;
  if (/^[0-9a-fA-F]{64}$/.test(rawKey)) return Buffer.from(rawKey, 'hex');
  const buf = Buffer.from(rawKey, 'base64');
  if (buf.length === 32) return buf;
  return crypto.createHash('sha256').update(rawKey).digest();
}

function encryptJson(keyMaterial, payload) {
  const key = resolveKey(keyMaterial);
  if (!key) throw new Error('CONTENT_OPS_ENCRYPTION_KEY is not configured');
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const plaintext = JSON.stringify(payload);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { ciphertext: encrypted.toString('base64'), iv: iv.toString('base64'), authTag: cipher.getAuthTag().toString('base64') };
}

function decryptJson(keyMaterial, { ciphertext, iv, authTag }) {
  const key = resolveKey(keyMaterial);
  if (!key) throw new Error('CONTENT_OPS_ENCRYPTION_KEY is not configured');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(authTag, 'base64'));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(ciphertext, 'base64')), decipher.final()]);
  return JSON.parse(decrypted.toString('utf8'));
}

function isEncryptionReady(strapi) {
  return Boolean(resolveKey(strapi.config.get('plugin::content-ops')?.encryptionKey));
}

module.exports = { encryptJson, decryptJson, isEncryptionReady };