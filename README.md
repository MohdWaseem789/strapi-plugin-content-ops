# ContentOps — bulk content change campaigns for Strapi 5

Your content team needs to rename a product, fix a URL, or update legal copy across hundreds of entries. Doing that one-by-one in the Content Manager does not scale. Shipping a one-off script does not give you preview, sign-off, or undo.

**ContentOps** is a Strapi 5 admin plugin that treats bulk edits like a controlled **operation**: preview the blast radius, export a full before/after file for stakeholders, apply in batches, and roll back from encrypted snapshots when someone changes their mind.

Built for **editors**, **integrators**, and **solution architects** who want guardrails without blocking throughput.

- **Source & issues:** [github.com/MohdWaseem789/strapi-plugin-content-ops](https://github.com/MohdWaseem789/strapi-plugin-content-ops)
- **npm:** `strapi-plugin-content-ops`

---

## At a glance

| You need to…                                   | ContentOps                                                          |
| ---------------------------------------------- | ------------------------------------------------------------------- |
| Find/replace across a filtered set             | Yes — text fields, components, dynamic zones, **Blocks** text nodes |
| Run the same change on **all locales**         | Yes — locale scope `*` (diff CSV sorted by locale)                  |
| Show legal/SEO a full impact file before apply | Yes — **Download full diff (CSV)**                                  |
| Undo a bulk mistake                            | Yes — operation rollback + **partial rollback** per entry           |
| Require a second admin on large jobs           | Yes — configurable approval threshold                               |
| Reuse playbooks across projects                | Yes — **template JSON export/import** + schedules                   |

---

## How it fits in your architecture

Think of three layers:

1. **Plan** — content type, field path, locale/status scope, Strapi-style JSON filter, operation parameters (find/replace, set value, relations, media, CSV rows).
2. **Preview** — validate against a schema allowlist, count matches, sample rows, optional **full diff export** (up to `maxPreviewExportRows`, default 10k).
3. **Execute** — frozen plan hash, batched writes, per-entry encrypted snapshots, audit events, optional approval queue.

Nothing writes to production content until you pass preview validation and explicitly apply (execute still requires `CONTENT_OPS_ENCRYPTION_KEY` for snapshots).

---

## Installation

**Requirements:** Strapi `^5.0.0`, Node 22+ (see `package.json` engines).

```bash
npm install strapi-plugin-content-ops
```

Enable the plugin:

```js
// config/plugins.js or config/plugins.ts
module.exports = {
  "content-ops": {
    enabled: true,
  },
};
```

Set a 32-byte encryption key (hex or base64) — required for **apply** and **rollback**:

```bash
# example: 64-char hex
CONTENT_OPS_ENCRYPTION_KEY=your_64_character_hex_key_here________________________________
```

Rebuild the admin and start Strapi:

```bash
npm run build
npm run develop
```

**Admin permissions** (Settings → Roles → ContentOps):

| Permission | Typical role                                |
| ---------- | ------------------------------------------- |
| Access     | Everyone who opens the plugin               |
| Read       | Preview operations                          |
| Execute    | Apply changes, save templates               |
| Approve    | Second pair of eyes on large jobs           |
| Rollback   | Undo operations (full or partial)           |
| Export     | Full preview diff CSV, template pack export |

---

## Using the admin UI

Navigation: **ContentOps → Operations | Content explorer | Templates & schedules**.

### Typical workflow (rebrand example)

1. **Operations** — pick content type and field (e.g. `title` or a Blocks `body` field).
2. Set **Locale** to one language or **All locales** for an i18n campaign.
3. **Find and replace** — enter old and new strings.
4. **Preview changes** — review count and sample table.
5. **Download full diff (CSV)** — attach for sign-off; only changed rows when `onlyChanged` is default.
6. **Apply changes** — background batches; large jobs may pause for **approval**.
7. If needed: **Rollback all** or **Partial** rollback for specific `documentId`s.

### Templates & schedules

Save a configuration as a template from Operations, then:

- **Export pack (JSON)** — move playbooks to another Strapi instance or client.
- **Import pack** — validates schema on import; duplicates are renamed by default.
- **Schedule** — run a template at a datetime (cron runner is built in).

### Content explorer

Browse entries, tune filters, and copy scope into Operations.

---

## Compared to other approaches

| Approach                                | Best for                    | Gap ContentOps fills                          |
| --------------------------------------- | --------------------------- | --------------------------------------------- |
| Content Manager one-by-one              | Tiny edits                  | No bulk, no campaign audit                    |
| Spreadsheet bulk editors                | Manual grid edits           | Weak on DZ/Blocks; limited governance         |
| CSV import plugins                      | File-driven ingest          | Not preview-first find/replace + op rollback  |
| Per-entry versioning (e.g. Paper Trail) | Single-document history     | Not scoped bulk campaigns                     |
| Custom scripts                          | Total flexibility           | No admin UX, audit, or encrypted undo         |
| **ContentOps**                          | **Governed bulk campaigns** | **Preview + diff CSV + snapshots + approval** |

_Closest marketplace overlap: bulk-update style plugins. ContentOps differentiates on **full diff export**, **Blocks/DZ paths**, **template portability**, and **partial rollback** in one editor-focused package._

---

## Safety model (for architects)

1. **Allowlist** — only configured `api::` types and declared field paths (nested components supported).
2. **Preview gate** — invalid plans never reach execute.
3. **Frozen plan** — hash stored at confirm so execution matches preview.
4. **Snapshots** — field-level ciphertext at rest; rollback uses post-apply `updatedAt` baseline to detect later edits.
5. **Limits** — batch size, preview/export caps, CSV size, rate limits.
6. **Approval** — entry count threshold; optional separate approver.

---

## Configuration

`config/plugins.js` → `content-ops` options:

| Option                    | Default | Purpose                         |
| ------------------------- | ------- | ------------------------------- |
| `batchSize`               | `25`    | Entries per batch               |
| `maxCountBeforeConfirm`   | `500`   | Above → approval required       |
| `maxAffectedHardLimit`    | `10000` | Reject if preview count exceeds |
| `maxPreviewExportRows`    | `10000` | Max rows in diff CSV            |
| `approvalEnabled`         | `true`  | Toggle approval                 |
| `requireSeparateApprover` | `true`  | Approver ≠ creator              |
| `rollbackWindowDays`      | `30`    | Rollback eligibility window     |
| `snapshotRetentionDays`   | `90`    | Snapshot expiry (cron purge)    |

---

## HTTP API (automation)

Recommended flow:

| Method | Path                                               | Description                                        |
| ------ | -------------------------------------------------- | -------------------------------------------------- |
| `POST` | `/content-ops/operations/prepare`                  | Validate + preview                                 |
| `GET`  | `/content-ops/operations/:publicId/preview-export` | Full diff CSV                                      |
| `POST` | `/content-ops/operations/preview-export`           | Diff from JSON body (`?format=json`)               |
| `POST` | `/content-ops/operations/:publicId/apply`          | Confirm + queue                                    |
| `GET`  | `/content-ops/operations/:publicId/status`         | Progress                                           |
| `POST` | `/content-ops/operations/:publicId/rollback`       | `{ "force": true, "documentIds": ["…"] }` optional |
| `GET`  | `/content-ops/operations/:publicId/items`          | Entries for partial rollback                       |
| `GET`  | `/content-ops/templates/export`                    | Template pack JSON                                 |
| `POST` | `/content-ops/templates/import`                    | Import pack                                        |

---

## Repository & support

| | |
|---|---|
| GitHub | [MohdWaseem789/strapi-plugin-content-ops](https://github.com/MohdWaseem789/strapi-plugin-content-ops) |
| Report a bug | [Open an issue](https://github.com/MohdWaseem789/strapi-plugin-content-ops/issues) |
| Publishing guide | [PUBLISHING.md](./PUBLISHING.md) (in repo) |

## License

MIT — see [LICENSE](./LICENSE).
