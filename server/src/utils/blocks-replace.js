'use strict';

const { applyFindReplace } = require('./field-transform');

/** Walk Strapi Blocks (Slate-style) JSON and find/replace only in `text` nodes. */
function replaceTextInBlocks(blocks, parameters) {
  if (!Array.isArray(blocks)) return blocks;
  return blocks.map((node) => walkBlockNode(node, parameters));
}

function walkBlockNode(node, parameters) {
  if (!node || typeof node !== 'object') return node;
  const out = Array.isArray(node) ? node.map((n) => walkBlockNode(n, parameters)) : { ...node };
  if (Array.isArray(node)) return out;

  if (out.type === 'text' && typeof out.text === 'string') {
    out.text = applyFindReplace(out.text, parameters);
  }
  if (Array.isArray(out.children)) {
    out.children = out.children.map((child) => walkBlockNode(child, parameters));
  }
  for (const key of Object.keys(out)) {
    if (key === 'children' || key === 'text') continue;
    const val = out[key];
    if (val && typeof val === 'object') {
      out[key] = walkBlockNode(val, parameters);
    }
  }
  return out;
}

function extractBlocksTextPreview(blocks, maxLen = 240) {
  if (!Array.isArray(blocks)) return '';
  const parts = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'text' && typeof node.text === 'string' && node.text.trim()) {
      parts.push(node.text.trim());
    }
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };
  blocks.forEach(walk);
  const joined = parts.join(' … ');
  if (joined.length <= maxLen) return joined;
  return `${joined.slice(0, maxLen)}…`;
}

module.exports = { replaceTextInBlocks, extractBlocksTextPreview };