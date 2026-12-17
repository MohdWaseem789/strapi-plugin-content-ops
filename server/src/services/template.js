'use strict';

const { TEMPLATE_UID } = require('../utils/constants');

const PACK_VERSION = '1.0';

function stripTemplate(row) {
  return {
    name: row.name,
    description: row.description || undefined,
    operationType: row.operationType,
    contentTypeUid: row.contentTypeUid,
    localeScope: row.localeScope || 'en',
    statusScope: row.statusScope || 'draft',
    fieldPath: row.fieldPath,
    filter: row.filter || {},
    parameters: row.parameters || {},
  };
}

module.exports = ({ strapi }) => ({
  async list() {
    return strapi.documents(TEMPLATE_UID).findMany({ sort: 'name:asc', limit: 200 });
  },
  async create(body, adminUserId) {
    return strapi.documents(TEMPLATE_UID).create({
      data: { ...body, adminUserId },
    });
  },
  async delete(documentId) {
    return strapi.documents(TEMPLATE_UID).delete({ documentId });
  },
  toOperationPayload(template) {
    return {
      label: template.name,
      operationType: template.operationType,
      contentTypeUid: template.contentTypeUid,
      localeScope: template.localeScope,
      statusScope: template.statusScope,
      fieldPath: template.fieldPath,
      filter: template.filter || {},
      parameters: template.parameters || {},
    };
  },
  exportPack(templates) {
    return {
      contentOpsTemplatePack: PACK_VERSION,
      exportedAt: new Date().toISOString(),
      templates: (templates || []).map(stripTemplate),
    };
  },
  normalizeImportPack(body) {
    if (body?.contentOpsTemplatePack && Array.isArray(body.templates)) return body.templates.map(stripTemplate);
    if (Array.isArray(body?.templates)) return body.templates.map(stripTemplate);
    if (body?.name && body?.operationType) return [stripTemplate(body)];
    throw new Error('Invalid template pack: expected { templates: [...] } or contentOpsTemplatePack export');
  },
  async importPack(body, adminUserId, { onDuplicate = 'rename' } = {}) {
    const payload = strapi.plugin('content-ops');
    const entries = this.normalizeImportPack(body);
    if (!entries.length) throw new Error('No templates in pack');
    const existing = await this.list();
    const names = new Set(existing.map((t) => t.name));
    const created = [];
    for (const entry of entries) {
      await payload.service('operationPayload').assertCreateBodyAsync(entry);
      let name = entry.name;
      if (names.has(name)) {
        if (onDuplicate === 'skip') continue;
        if (onDuplicate === 'fail') throw new Error(`Template already exists: ${name}`);
        let n = 2;
        while (names.has(`${name} (${n})`)) n += 1;
        name = `${name} (${n})`;
      }
      names.add(name);
      const row = await this.create({ ...entry, name }, adminUserId);
      created.push(row);
    }
    return { imported: created.length, skipped: entries.length - created.length, templates: created };
  },
});