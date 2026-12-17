import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Field,
  Flex,
  SingleSelect,
  SingleSelectOption,
  TextInput,
  Textarea,
  Typography,
  Badge,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Loader,
  Checkbox,
} from '@strapi/design-system';
import { useFetchClient, useNotification } from '@strapi/strapi/admin';
import { PluginLayout } from '../components/PluginLayout';
import { ContentScopeFields } from '../components/ContentScopeFields';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LiveAnnouncer } from '../components/LiveAnnouncer';
import { TemplatePicker } from '../components/TemplatePicker';
import { PartialRollbackDialog } from '../components/PartialRollbackDialog';

const OPERATION_LABELS = {
  FIND_REPLACE: 'Find and replace text',
  BULK_SET: 'Set field value',
  RELATION_SET: 'Update relations',
  MEDIA_SET: 'Set media',
  CSV_IMPORT: 'Import from CSV',
};

const HomePage = () => {
  const { get, post } = useFetchClient();
  const { toggleNotification } = useNotification();
  const [meta, setMeta] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [preparing, setPreparing] = useState(false);
  const [applying, setApplying] = useState(false);
  const [activePublicId, setActivePublicId] = useState(null);
  const [status, setStatus] = useState(null);
  const [preview, setPreview] = useState(null);
  const [prepareMeta, setPrepareMeta] = useState(null);
  const [draftPublicId, setDraftPublicId] = useState(null);
  const [historyFilter, setHistoryFilter] = useState({ status: '', contentTypeUid: '' });
  const [announcement, setAnnouncement] = useState('');
  const [rollbackConfirm, setRollbackConfirm] = useState(null);
  const [partialRollback, setPartialRollback] = useState(null);

  const [form, setForm] = useState({
    label: '',
    contentTypeUid: '',
    fieldPath: '',
    localeScope: 'en',
    statusScope: 'draft',
    operationType: 'FIND_REPLACE',
    find: '',
    replace: '',
    bulkValue: '',
    onlyIfEmpty: false,
    relationIds: '',
    relationMode: 'set',
    filterJson: '{}',
    csvText: 'documentId,locale,value\n',
    mediaFileId: '',
    mediaClear: false,
  });

  const loadHistory = useCallback(async () => {
    try {
      const params = {};
      if (historyFilter.status) params.status = historyFilter.status;
      if (historyFilter.contentTypeUid) params.contentTypeUid = historyFilter.contentTypeUid;
      const { data: list } = await get('/content-ops/operations', { params });
      setHistory(list.results || []);
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to load operation history' });
    }
  }, [get, toggleNotification, historyFilter.contentTypeUid, historyFilter.status]);

  const loadMeta = useCallback(async () => {
    setLoading(true);
    try {
      const { data: metaData } = await get('/content-ops/meta');
      setMeta(metaData);
      setForm((f) => {
        if (f.contentTypeUid) return f;
        const ct = metaData.contentTypes?.[0];
        if (!ct) return f;
        return {
          ...f,
          contentTypeUid: ct.uid,
          fieldPath: ct.writableFields?.[0]?.path || '',
          localeScope: metaData.locales?.[0] || 'en',
        };
      });
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to load ContentOps meta' });
    } finally {
      setLoading(false);
    }
  }, [get, toggleNotification]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    if (!loading) loadHistory();
  }, [loadHistory, loading]);

  useEffect(() => {
    if (!activePublicId) return undefined;
    const id = setInterval(async () => {
      try {
        const { data } = await get(`/content-ops/operations/${activePublicId}/status`);
        setStatus(data);
        if (['completed', 'partially_failed', 'failed', 'cancelled', 'rolled_back'].includes(data.status)) {
          clearInterval(id);
          loadHistory();
        }
      } catch {
        /* ignore */
      }
    }, 1200);
    return () => clearInterval(id);
  }, [activePublicId, get, loadHistory]);

  const selectedCt = meta?.contentTypes?.find((c) => c.uid === form.contentTypeUid);
  const selectedField = useMemo(
    () => (selectedCt?.writableFields || []).find((f) => f.path === form.fieldPath),
    [selectedCt, form.fieldPath]
  );

  const operationTypes = useMemo(() => {
    if (selectedField?.kind === 'relation') return ['RELATION_SET'];
    if (selectedField?.kind === 'media') return ['MEDIA_SET'];
    return ['FIND_REPLACE', 'BULK_SET', 'CSV_IMPORT'];
  }, [selectedField]);

  useEffect(() => {
    if (operationTypes.length && !operationTypes.includes(form.operationType)) {
      setForm((f) => ({ ...f, operationType: operationTypes[0] }));
    }
  }, [operationTypes, form.operationType]);

  const buildPayload = () => {
    let filter = {};
    try {
      filter = JSON.parse(form.filterJson || '{}');
    } catch {
      throw new Error('Filter JSON is invalid');
    }
    if (form.operationType === 'FIND_REPLACE' && form.find && !form.fieldPath.includes('.') && !form.fieldPath.includes('@')) {
      filter = { ...filter, [form.fieldPath]: { $containsi: form.find } };
    }
    const parameters =
      form.operationType === 'FIND_REPLACE'
        ? { find: form.find, replace: form.replace, matchMode: 'contains', caseSensitive: false }
        : form.operationType === 'BULK_SET'
          ? { value: form.bulkValue, onlyIfEmpty: form.onlyIfEmpty }
          : form.operationType === 'RELATION_SET'
            ? {
                documentIds: form.relationIds
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                mode: form.relationMode,
              }
            : form.operationType === 'MEDIA_SET'
              ? {
                  fileDocumentId: form.mediaFileId || undefined,
                  clear: form.mediaClear,
                }
              : { csvText: form.csvText };

    return {
      label: form.label || 'Bulk operation',
      operationType: form.operationType,
      contentTypeUid: form.contentTypeUid,
      localeScope: form.localeScope,
      statusScope: form.statusScope,
      fieldPath: form.fieldPath,
      filter,
      parameters,
    };
  };

  const runPrepare = async () => {
    setPreparing(true);
    setPreview(null);
    setPrepareMeta(null);
    setDraftPublicId(null);
    setStatus(null);
    try {
      const payload = buildPayload();
      const { data } = await post('/content-ops/operations/prepare', payload);
      setDraftPublicId(data.publicId);
      if (!data.ok) {
        toggleNotification({ type: 'danger', message: (data.errors || []).join(', ') || 'Preview failed validation' });
        return;
      }
      setPrepareMeta({
        estimatedAffected: data.estimatedAffected,
        requiresExtraConfirmation: data.requiresExtraConfirmation,
      });
      setPreview(data.preview);
      toggleNotification({ type: 'success', message: 'Preview ready — review changes before applying' });
    } catch (e) {
      toggleNotification({
        type: 'danger',
        message: e?.response?.data?.error?.message || e.message || 'Preview failed',
      });
    } finally {
      setPreparing(false);
    }
  };

  const runApply = async () => {
    const publicId = draftPublicId;
    if (!publicId) return;
    setApplying(true);
    try {
      const { data } = await post(`/content-ops/operations/${publicId}/apply`);
      if (data.needsApproval) {
        toggleNotification({
          type: 'warning',
          message: 'This operation affects many entries. A second administrator must approve it in History.',
        });
        loadHistory();
        return;
      }
      setActivePublicId(publicId);
      toggleNotification({ type: 'success', message: 'Changes are being applied in the background' });
    } catch (e) {
      toggleNotification({ type: 'danger', message: e?.response?.data?.error?.message || 'Apply failed' });
    } finally {
      setApplying(false);
    }
  };

  const saveTemplate = async () => {
    try {
      const payload = buildPayload();
      await post('/content-ops/templates', {
        name: payload.label || `Template ${payload.fieldPath}`,
        operationType: payload.operationType,
        contentTypeUid: payload.contentTypeUid,
        localeScope: payload.localeScope,
        statusScope: payload.statusScope,
        fieldPath: payload.fieldPath,
        filter: payload.filter,
        parameters: payload.parameters,
      });
      toggleNotification({ type: 'success', message: 'Template saved' });
    } catch (e) {
      toggleNotification({ type: 'danger', message: e?.response?.data?.error?.message || 'Save template failed' });
    }
  };

  const rollback = async (publicId, { force = false, documentIds = null } = {}) => {
    setApplying(true);
    try {
      await post(`/content-ops/operations/${publicId}/rollback`, {
        force,
        ...(documentIds?.length ? { documentIds } : {}),
      });
      toggleNotification({ type: 'success', message: 'Rollback completed' });
      setAnnouncement('Rollback completed');
      loadHistory();
    } catch (e) {
      if (e?.response?.status === 409 && !force) {
        setRollbackConfirm({
          publicId,
          message:
            e?.response?.data?.error?.message ||
            'Entries changed after this operation. Force rollback overwrites current content.',
        });
        setApplying(false);
        return;
      }
      toggleNotification({ type: 'danger', message: e?.response?.data?.error?.message || 'Rollback failed' });
    } finally {
      setApplying(false);
    }
  };

  const applyTemplate = (tpl) => {
    setForm((f) => ({
      ...f,
      label: tpl.name,
      contentTypeUid: tpl.contentTypeUid,
      fieldPath: tpl.fieldPath,
      localeScope: tpl.localeScope,
      statusScope: tpl.statusScope,
      operationType: tpl.operationType,
      filterJson: JSON.stringify(tpl.filter || {}),
    }));
    setAnnouncement(`Template ${tpl.name} applied`);
  };

  const approve = async (publicId) => {
    setApplying(true);
    try {
      await post(`/content-ops/operations/${publicId}/approve`);
      await post(`/content-ops/operations/${publicId}/execute`);
      setActivePublicId(publicId);
      toggleNotification({ type: 'success', message: 'Approved and queued for execution' });
      loadHistory();
    } catch (e) {
      toggleNotification({ type: 'danger', message: e?.response?.data?.error?.message || 'Approve failed' });
    } finally {
      setApplying(false);
    }
  };

  const executeApproved = async (publicId) => {
    setApplying(true);
    try {
      await post(`/content-ops/operations/${publicId}/execute`);
      setActivePublicId(publicId);
      toggleNotification({ type: 'success', message: 'Operation queued' });
    } catch (e) {
      toggleNotification({ type: 'danger', message: e?.response?.data?.error?.message || 'Execute failed' });
    } finally {
      setApplying(false);
    }
  };

  const downloadBlob = (filename, text, mime = 'text/csv') => {
    const blob = new Blob([typeof text === 'string' ? text : JSON.stringify(text)], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = async (publicId) => {
    try {
      const { data } = await get(`/content-ops/operations/${publicId}/export`, { params: { format: 'csv' } });
      downloadBlob(`content-ops-${publicId}.csv`, data);
    } catch {
      toggleNotification({ type: 'danger', message: 'Export failed' });
    }
  };

  const downloadPreviewDiff = async (publicId) => {
    try {
      const { data } = await get(`/content-ops/operations/${publicId}/preview-export`, {
        params: { onlyChanged: true },
      });
      downloadBlob(`content-ops-diff-${publicId}.csv`, data);
      toggleNotification({ type: 'success', message: 'Full before/after diff downloaded' });
    } catch (e) {
      toggleNotification({
        type: 'danger',
        message: e?.response?.data?.error?.message || e?.response?.data?.error || 'Diff export failed',
      });
    }
  };

  const pendingApprovals = useMemo(
    () => history.filter((row) => row.status === 'awaiting_approval'),
    [history]
  );

  if (loading) {
    return (
      <PluginLayout title="ContentOps" subtitle="Bulk content operations">
        <Loader>Loading ContentOps…</Loader>
      </PluginLayout>
    );
  }

  return (
    <PluginLayout title="ContentOps" subtitle="Preview bulk changes, apply safely, and roll back when needed">
      <LiveAnnouncer message={announcement} />
      <ConfirmDialog
        open={Boolean(rollbackConfirm)}
        title="Force rollback?"
        message={rollbackConfirm?.message}
        confirmLabel="Force rollback"
        onCancel={() => setRollbackConfirm(null)}
        onConfirm={() => {
          const id = rollbackConfirm.publicId;
          setRollbackConfirm(null);
          rollback(id, { force: true });
        }}
      />
      <PartialRollbackDialog
        open={Boolean(partialRollback)}
        publicId={partialRollback?.publicId}
        get={get}
        applying={applying}
        onClose={() => setPartialRollback(null)}
        onConfirm={(documentIds) => {
          const id = partialRollback.publicId;
          setPartialRollback(null);
          rollback(id, { documentIds });
        }}
      />
      {!meta?.features?.encryptionReady ? (
        <Box padding={4} marginBottom={4} background="danger100" hasRadius>
          <Typography textColor="danger700">
            Set CONTENT_OPS_ENCRYPTION_KEY (32-byte hex or base64) before executing or rolling back.
          </Typography>
        </Box>
      ) : null}
      {pendingApprovals.length ? (
        <Box padding={4} marginBottom={4} background="warning100" hasRadius>
          <Flex justifyContent="space-between" alignItems="center" gap={4}>
            <Typography textColor="warning700">
              {pendingApprovals.length} operation{pendingApprovals.length === 1 ? '' : 's'} waiting for a second
              administrator to approve.
            </Typography>
            <Button size="S" onClick={() => setHistoryFilter({ status: 'awaiting_approval', contentTypeUid: '' })}>
              Show in history
            </Button>
          </Flex>
        </Box>
      ) : null}

      <Box padding={4} marginBottom={6} background="neutral0" hasRadius shadow="filterShadow">
        <Typography variant="beta" marginBottom={4}>
          New operation
        </Typography>
        <Flex direction="column" gap={4} alignItems="stretch">
          <TemplatePicker onApply={applyTemplate} />
          <Field.Root>
            <Field.Label>Label</Field.Label>
            <TextInput
              aria-required="true"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
          </Field.Root>
          <ContentScopeFields
            meta={meta}
            contentTypeUid={form.contentTypeUid}
            onContentTypeChange={(v) =>
              setForm({
                ...form,
                contentTypeUid: v,
                fieldPath: meta.contentTypes.find((c) => c.uid === v)?.writableFields?.[0]?.path || '',
              })
            }
            locale={form.localeScope}
            onLocaleChange={(v) => setForm({ ...form, localeScope: v })}
            statusScope={form.statusScope}
            onStatusChange={(v) => setForm({ ...form, statusScope: v })}
            filterJson={form.filterJson}
            onFilterChange={(v) => setForm({ ...form, filterJson: v })}
          />
          <Field.Root>
            <Field.Label>Field</Field.Label>
            <SingleSelect value={form.fieldPath} onChange={(v) => setForm({ ...form, fieldPath: v })}>
              {(selectedCt?.writableFields || []).map((f) => (
                <SingleSelectOption key={f.path} value={f.path}>
                  {f.path}
                </SingleSelectOption>
              ))}
            </SingleSelect>
          </Field.Root>
          <Field.Root>
            <Field.Label>Operation type</Field.Label>
            <SingleSelect value={form.operationType} onChange={(v) => setForm({ ...form, operationType: v })}>
              {operationTypes.map((t) => (
                <SingleSelectOption key={t} value={t}>
                  {OPERATION_LABELS[t] || t}
                </SingleSelectOption>
              ))}
            </SingleSelect>
          </Field.Root>
          {form.operationType === 'FIND_REPLACE' ? (
            <Flex gap={4}>
              <Field.Root flex={1}>
                <Field.Label>Find contains</Field.Label>
                <TextInput value={form.find} onChange={(e) => setForm({ ...form, find: e.target.value })} />
              </Field.Root>
              <Field.Root flex={1}>
                <Field.Label>Replace with</Field.Label>
                <TextInput value={form.replace} onChange={(e) => setForm({ ...form, replace: e.target.value })} />
              </Field.Root>
            </Flex>
          ) : null}

          {form.operationType === 'BULK_SET' ? (
            <Flex gap={4} alignItems="flex-end">
              <Field.Root flex={1}>
                <Field.Label>Set value</Field.Label>
                <TextInput value={form.bulkValue} onChange={(e) => setForm({ ...form, bulkValue: e.target.value })} />
              </Field.Root>
              <Checkbox checked={form.onlyIfEmpty} onCheckedChange={(v) => setForm({ ...form, onlyIfEmpty: v })}>
                Only if empty
              </Checkbox>
            </Flex>
          ) : null}

          {form.operationType === 'RELATION_SET' ? (
            <Flex gap={4}>
              <Field.Root flex={1}>
                <Field.Label>Related document IDs (comma-separated)</Field.Label>
                <TextInput value={form.relationIds} onChange={(e) => setForm({ ...form, relationIds: e.target.value })} />
              </Field.Root>
              <Field.Root width="160px">
                <Field.Label>Mode</Field.Label>
                <SingleSelect value={form.relationMode} onChange={(v) => setForm({ ...form, relationMode: v })}>
                  <SingleSelectOption value="set">set</SingleSelectOption>
                  <SingleSelectOption value="connect">connect</SingleSelectOption>
                  <SingleSelectOption value="disconnect">disconnect</SingleSelectOption>
                </SingleSelect>
              </Field.Root>
            </Flex>
          ) : null}

          {form.operationType === 'CSV_IMPORT' ? (
            <Field.Root>
              <Field.Label>CSV (documentId, locale, value)</Field.Label>
              <Textarea
                aria-label="CSV import data"
                value={form.csvText}
                onChange={(e) => setForm({ ...form, csvText: e.target.value })}
              />
            </Field.Root>
          ) : null}

          {form.operationType === 'MEDIA_SET' ? (
            <Flex gap={4} alignItems="flex-end">
              <Field.Root flex={1}>
                <Field.Label>Upload file documentId</Field.Label>
                <TextInput
                  aria-label="Media file document ID"
                  value={form.mediaFileId}
                  onChange={(e) => setForm({ ...form, mediaFileId: e.target.value })}
                />
              </Field.Root>
              <Checkbox checked={form.mediaClear} onCheckedChange={(v) => setForm({ ...form, mediaClear: v })}>
                Clear media
              </Checkbox>
            </Flex>
          ) : null}

          <Flex gap={2} wrap="wrap" alignItems="center">
            <Button onClick={runPrepare} loading={preparing} disabled={applying}>
              Preview changes
            </Button>
            <Button
              onClick={runApply}
              loading={applying}
              disabled={!draftPublicId || !preview || !meta?.features?.encryptionReady || preparing}
            >
              Apply changes
            </Button>
            <Button onClick={saveTemplate} variant="tertiary" disabled={preparing || applying}>
              Save as template
            </Button>
          </Flex>
          <Typography textColor="neutral600" variant="pi">
            Step 1: Preview counts matching entries and shows a sample of before/after values. Step 2: Apply runs the change
            in batches (large jobs may require a second admin to approve).
          </Typography>
        </Flex>
      </Box>

      {preview ? (
        <Box padding={4} marginBottom={6} background="neutral0" hasRadius shadow="filterShadow">
          <Flex gap={2} alignItems="center" marginBottom={2} wrap="wrap">
            <Typography variant="beta">Preview</Typography>
            <Badge>
              {preview.total} entr{preview.total === 1 ? 'y' : 'ies'}
              {prepareMeta?.requiresExtraConfirmation ? ' · approval required' : ''}
            </Badge>
            {draftPublicId ? (
              <Button size="S" variant="secondary" onClick={() => downloadPreviewDiff(draftPublicId)}>
                Download full diff (CSV)
              </Button>
            ) : null}
          </Flex>
          <Typography textColor="neutral600" variant="pi" marginBottom={2}>
            Table shows a sample only. Download the CSV for every before/after line (share with legal or stakeholders
            before apply). Blocks fields show readable text excerpts.
          </Typography>
          <Table colCount={4} rowCount={(preview.rows?.length || 0) + 1} marginTop={4}>
            <Thead>
              <Tr>
                <Th>Document</Th>
                <Th>Locale</Th>
                <Th>Before</Th>
                <Th>After</Th>
              </Tr>
            </Thead>
            <Tbody>
              {(preview.rows || []).map((row) => (
                <Tr key={`${row.documentId}-${row.locale}`}>
                  <Td>{row.documentId}</Td>
                  <Td>{row.locale}</Td>
                  <Td>{String(row.before ?? '')}</Td>
                  <Td>{String(row.after ?? '')}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      ) : null}

      {status ? (
        <Box padding={4} marginBottom={6} background="neutral0" hasRadius shadow="filterShadow">
          <Flex gap={2} alignItems="center" marginBottom={2}>
            <Typography variant="beta">Active run</Typography>
            <Badge>{status.status}</Badge>
          </Flex>
          <Typography>
            {status.processedCount} / {status.affectedTotal} — {status.successCount} ok, {status.failureCount} failed
          </Typography>
        </Box>
      ) : null}

      <Box padding={4} background="neutral0" hasRadius shadow="filterShadow">
        <Typography variant="beta" marginBottom={4}>
          Operation history
        </Typography>
        <Flex gap={4} marginBottom={4}>
          <Field.Root flex={1}>
            <Field.Label>Filter by status</Field.Label>
            <SingleSelect
              value={historyFilter.status}
              onChange={(v) => setHistoryFilter({ ...historyFilter, status: v })}
            >
              <SingleSelectOption value="">All</SingleSelectOption>
              <SingleSelectOption value="completed">completed</SingleSelectOption>
              <SingleSelectOption value="awaiting_approval">awaiting_approval</SingleSelectOption>
              <SingleSelectOption value="failed">failed</SingleSelectOption>
              <SingleSelectOption value="rolled_back">rolled_back</SingleSelectOption>
            </SingleSelect>
          </Field.Root>
          <Field.Root flex={1}>
            <Field.Label>Filter by content type</Field.Label>
            <SingleSelect
              value={historyFilter.contentTypeUid}
              onChange={(v) => setHistoryFilter({ ...historyFilter, contentTypeUid: v })}
            >
              <SingleSelectOption value="">All</SingleSelectOption>
              {meta.contentTypes.map((ct) => (
                <SingleSelectOption key={ct.uid} value={ct.uid}>
                  {ct.displayName}
                </SingleSelectOption>
              ))}
            </SingleSelect>
          </Field.Root>
        </Flex>
        <Table colCount={7} rowCount={history.length + 1}>
          <Thead>
            <Tr>
              <Th>Label</Th>
              <Th>Type</Th>
              <Th>Status</Th>
              <Th>Affected</Th>
              <Th>Content type</Th>
              <Th>Results</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {history.map((row) => (
              <Tr key={row.publicId}>
                <Td>{row.label || row.publicId.slice(0, 8)}</Td>
                <Td>{row.operationType}</Td>
                <Td>
                  <Badge>{row.status}</Badge>
                </Td>
                <Td>{row.affectedTotal ?? '—'}</Td>
                <Td>{row.contentTypeUid}</Td>
                <Td>
                  {row.successCount != null ? `${row.successCount} ok / ${row.failureCount} fail` : '—'}
                </Td>
                <Td>
                  <Flex gap={2}>
                    {row.status === 'awaiting_approval' ? (
                      <Button size="S" onClick={() => approve(row.publicId)} disabled={applying}>
                        Approve
                      </Button>
                    ) : null}
                    {row.status === 'confirmed' ? (
                      <Button size="S" onClick={() => executeApproved(row.publicId)} disabled={applying}>
                        Run
                      </Button>
                    ) : null}
                    {['completed', 'partially_failed'].includes(row.status) ? (
                      <>
                        <Button size="S" variant="secondary" onClick={() => rollback(row.publicId)}>
                          Rollback all
                        </Button>
                        <Button size="S" variant="tertiary" onClick={() => setPartialRollback({ publicId: row.publicId })}>
                          Partial
                        </Button>
                      </>
                    ) : null}
                    {['completed', 'partially_failed', 'failed'].includes(row.status) ? (
                      <Button size="S" variant="tertiary" onClick={() => exportCsv(row.publicId)}>
                        Export CSV
                      </Button>
                    ) : null}
                  </Flex>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </PluginLayout>
  );
};

export { HomePage };