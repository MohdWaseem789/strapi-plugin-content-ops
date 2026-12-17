'use strict';

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out.map((c) => c.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
}

function parseCsv(text) {
  const lines = String(text)
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = parseCsvLine(lines[0]);
  const rows = lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = values[i] ?? '';
    });
    return row;
  });
  return { headers, rows };
}

function rowsToImportParameters(rows) {
  const normalized = rows
    .map((r) => ({
      documentId: r.documentId || r.document_id,
      locale: r.locale || 'en',
      value: r.value ?? r.newValue ?? r.new_value,
    }))
    .filter((r) => r.documentId);
  const rowMap = {};
  for (const r of normalized) {
    rowMap[`${r.documentId}:${r.locale}`] = r;
  }
  return { rows: normalized, rowMap };
}

function itemsToCsv(items) {
  const header = 'documentId,locale,itemStatus,errorMessage';
  const lines = items.map((i) =>
    [i.targetDocumentId, i.locale, i.itemStatus, i.errorMessage || ''].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')
  );
  return [header, ...lines].join('\n');
}

function escapeCsvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function previewDiffToCsv(rows, { plan = {}, operationMeta = {}, stats = {} } = {}) {
  const metaLines = [
    '# ContentOps preview diff export',
    `# generatedAt: ${new Date().toISOString()}`,
    `# contentTypeUid: ${plan.contentTypeUid || ''}`,
    `# operationType: ${plan.operationType || ''}`,
    `# fieldPath: ${plan.fieldPath || ''}`,
    `# localeScope: ${plan.localeScope || ''}`,
    `# statusScope: ${plan.statusScope || ''}`,
    `# label: ${operationMeta.label || ''}`,
    `# matchedTotal: ${stats.total ?? ''}`,
    `# includedRows: ${stats.included ?? rows.length}`,
    `# skippedUnchanged: ${stats.skippedUnchanged ?? ''}`,
    '#',
  ];
  const header = 'documentId,locale,status,fieldPath,before,after';
  const dataLines = rows.map((r) =>
    [r.documentId, r.locale, r.status, r.fieldPath, r.before, r.after].map(escapeCsvCell).join(',')
  );
  return [...metaLines, header, ...dataLines].join('\n');
}

module.exports = () => ({ parseCsv, rowsToImportParameters, itemsToCsv, parseCsvLine, previewDiffToCsv, escapeCsvCell });