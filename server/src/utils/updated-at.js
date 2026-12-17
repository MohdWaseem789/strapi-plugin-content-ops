'use strict';

function updatedAtMismatch(stored, current) {
  if (!stored || !current) return false;
  const a = new Date(stored).getTime();
  const b = new Date(current).getTime();
  if (!Number.isNaN(a) && !Number.isNaN(b)) return a !== b;
  return String(stored) !== String(current);
}

module.exports = { updatedAtMismatch };