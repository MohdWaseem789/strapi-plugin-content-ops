# Strapi 5 bulk find & replace plugin — ContentOps

[![npm version](https://img.shields.io/npm/v/strapi-plugin-content-ops.svg)](https://www.npmjs.com/package/strapi-plugin-content-ops)
[![license](https://img.shields.io/npm/l/strapi-plugin-content-ops.svg)](https://www.npmjs.com/package/strapi-plugin-content-ops)

ContentOps is a Strapi 5 admin plugin for governed bulk content changes: filter entries, find and replace text (including Blocks and dynamic zones), preview matches, export a full before/after CSV for sign-off, apply in batches, and roll back from encrypted snapshots.

```bash
npm install strapi-plugin-content-ops
```

| | |
| --- | --- |
| npm | [strapi-plugin-content-ops](https://www.npmjs.com/package/strapi-plugin-content-ops) |
| Repository | [MohdWaseem789/strapi-plugin-content-ops](https://github.com/MohdWaseem789/strapi-plugin-content-ops) |
| Issues | [GitHub Issues](https://github.com/MohdWaseem789/strapi-plugin-content-ops/issues) |

---

## See it in action

![ContentOps workflow: operations, content explorer, and templates in Strapi 5](./docs/content-ops-demo.gif)

| Operations | Content explorer |
| --- | --- |
| ![Bulk find and replace in the ContentOps operations screen](./docs/screenshots/01-operations.png) | ![Filter entries before a bulk edit in Content explorer](./docs/screenshots/03-explorer.png) |

![Templates, JSON pack import/export, and scheduled bulk runs](./docs/screenshots/04-templates.png)

---

## Who is this for?

Teams that need bulk edits with preview and undo—not one-off scripts or manual Content Manager work:

- Rebrand product names or URLs across hundreds of entries
- Fix legal or SEO copy on a filtered set (attach the CSV diff for stakeholders)
- Run i18n campaigns on one locale or all locales
- Recover from mistakes with full operation rollback or partial rollback per entry

---

## Features at a glance

| Need | ContentOps |
| --- | --- |
| Bulk find and replace on a filtered set | Text, components, dynamic zones, Blocks text nodes |
| Strapi 5 and i18n | Per-locale or all locales (`*`) |
| Sign-off before apply | Download full diff (CSV) |
| Safety after apply | Encrypted field snapshots and rollback |
| Large jobs | Optional two-person approval |
| Repeatable playbooks | Template JSON export/import and schedules |

---

## Requirements

- Strapi `^5.0.0`
- Node.js `>=18.0.0` and `<26.x.x` (typical Strapi 5 range; see `engines` in `package.json`)

---

## Installation

### 1. Install

Use the command at the top of this README (`npm install strapi-plugin-content-ops`).

### 2. Enable the plugin

```js
// config/plugins.js or config/plugins.ts
module.exports = {
  "content-ops": {
    enabled: true,
  },
};
```

### 3. Set the encryption key (required for apply and rollback)

Snapshots use a 32-byte key (hex or base64). Generate hex:

```bash
openssl rand -hex 32
```

Add to `.env`:

```bash
CONTENT_OPS_ENCRYPTION_KEY=<your_64_character_hex_string>
```

### 4. Build and run

```bash
npm run build
npm run develop
```

### 5. Admin permissions

**Settings → Roles → ContentOps**

| Permission | Use |
| --- | --- |
| Access | Open the plugin |
| Read | Preview operations |
| Execute | Apply changes, save templates |
| Approve | Approve large jobs |
| Rollback | Full or partial rollback |
| Export | Diff CSV, template packs |

---

## Quick start (bulk find & replace)

1. Open **ContentOps → Operations**.
2. Choose content type and field (e.g. `title` or a Blocks `body` field).
3. Set locale (single language or all locales).
4. Enter find and replace text, then **Preview changes**.
5. **Download full diff (CSV)** for review.
6. **Apply changes** (batched; large jobs may require approval).
7. Use **Rollback** or partial rollback if needed.

**Templates and schedules** — save a configuration as a template, export or import JSON packs, or schedule a run.

**Content explorer** — browse entries, refine filters, copy scope into Operations.

---

## How it works

1. **Plan** — content type, field path, locale/status, JSON filter, operation payload (find/replace, set value, relations, media, CSV).
2. **Preview** — schema allowlist validation, match count, samples, optional full diff export (default cap 10,000 rows).
3. **Execute** — frozen plan hash, batched writes, encrypted snapshots, audit events, optional approval.

Nothing is written until preview succeeds and you explicitly apply.

---

## Configuration

In `config/plugins.js`, under `content-ops`:

| Option | Default | Purpose |
| --- | --- | --- |
| `batchSize` | `25` | Entries per batch |
| `maxCountBeforeConfirm` | `500` | Above this count, approval is required |
| `maxAffectedHardLimit` | `10000` | Reject preview if count exceeds limit |
| `maxPreviewExportRows` | `10000` | Max rows in diff CSV |
| `approvalEnabled` | `true` | Toggle approval workflow |
| `requireSeparateApprover` | `true` | Approver cannot be the operation creator |
| `rollbackWindowDays` | `30` | Rollback eligibility window |
| `snapshotRetentionDays` | `90` | Snapshot retention (cron purge) |

---

## HTTP API (automation)

These are **Strapi admin API** routes (not public Content API). Call them with an **admin JWT**:

1. Obtain a token: `POST /admin/login` with admin email and password.
2. Send `Authorization: Bearer <token>` on each request.
3. Grant the matching ContentOps permissions on that admin role (see table above).

Base path on a default install: `http://localhost:1337` + paths below (same host as the admin panel).

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/content-ops/operations/prepare` | Validate and preview |
| `GET` | `/content-ops/operations/:publicId/preview-export` | Full diff CSV |
| `POST` | `/content-ops/operations/preview-export` | Diff from JSON body (`?format=json`) |
| `POST` | `/content-ops/operations/:publicId/apply` | Confirm and queue execution |
| `GET` | `/content-ops/operations/:publicId/status` | Execution progress |
| `POST` | `/content-ops/operations/:publicId/rollback` | Rollback; optional `documentIds` for partial rollback |
| `GET` | `/content-ops/operations/:publicId/items` | Entries eligible for partial rollback |
| `GET` | `/content-ops/templates/export` | Template pack JSON |
| `POST` | `/content-ops/templates/import` | Import template pack |

---

## Compare with other options

| Approach | Best for | ContentOps adds |
| --- | --- | --- |
| Content Manager | Small edits | Bulk scope, operation audit |
| Spreadsheet bulk tools | Grid edits | Blocks/DZ paths and governance |
| CSV import plugins | File ingest | Preview-first find/replace and rollback |
| Custom scripts | Maximum flexibility | Admin UI, snapshots, approval |

---

## Support

| | |
| --- | --- |
| GitHub | [MohdWaseem789/strapi-plugin-content-ops](https://github.com/MohdWaseem789/strapi-plugin-content-ops) |
| Bugs | [Open an issue](https://github.com/MohdWaseem789/strapi-plugin-content-ops/issues) |
| Strapi Marketplace | [Community Marketplace](https://community.strapi.io/marketplace) — search **ContentOps** after your listing is approved |

## License

MIT — see [LICENSE](./LICENSE).