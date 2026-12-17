import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Field,
  Flex,
  TextInput,
  Typography,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Loader,
  SingleSelect,
  SingleSelectOption,
} from '@strapi/design-system';
import { useFetchClient, useNotification } from '@strapi/strapi/admin';
import { PluginLayout } from '../components/PluginLayout';

const TemplatesPage = () => {
  const { get, post, del } = useFetchClient();
  const { toggleNotification } = useNotification();
  const [templates, setTemplates] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scheduleForm, setScheduleForm] = useState({ label: '', runAt: '', templateDocumentId: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [t, s] = await Promise.all([get('/content-ops/templates'), get('/content-ops/schedules')]);
      setTemplates(t.data.results || []);
      setSchedules(s.data.results || []);
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to load templates' });
    } finally {
      setLoading(false);
    }
  }, [get, toggleNotification]);

  useEffect(() => {
    load();
  }, [load]);

  const scheduleFromTemplate = async () => {
    const tpl = templates.find((t) => t.documentId === scheduleForm.templateDocumentId);
    if (!tpl || !scheduleForm.runAt) {
      toggleNotification({ type: 'warning', message: 'Pick template and run time' });
      return;
    }
    try {
      await post('/content-ops/schedules', {
        label: scheduleForm.label || tpl.name,
        runAt: new Date(scheduleForm.runAt).toISOString(),
        planPayload: {
          label: tpl.name,
          operationType: tpl.operationType,
          contentTypeUid: tpl.contentTypeUid,
          localeScope: tpl.localeScope,
          statusScope: tpl.statusScope,
          fieldPath: tpl.fieldPath,
          filter: tpl.filter || {},
          parameters: tpl.parameters || {},
        },
      });
      toggleNotification({ type: 'success', message: 'Scheduled' });
      load();
    } catch (e) {
      toggleNotification({ type: 'danger', message: e?.response?.data?.error?.message || 'Schedule failed' });
    }
  };

  const cancelSchedule = async (documentId) => {
    await post(`/content-ops/schedules/${documentId}/cancel`);
    load();
  };

  const removeTemplate = async (documentId) => {
    await del(`/content-ops/templates/${documentId}`);
    load();
  };

  const exportTemplates = async () => {
    try {
      const { data } = await get('/content-ops/templates/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'content-ops-templates.json';
      a.click();
      URL.revokeObjectURL(url);
      toggleNotification({ type: 'success', message: 'Templates exported' });
    } catch {
      toggleNotification({ type: 'danger', message: 'Export failed — check export permission' });
    }
  };

  const importTemplates = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const pack = JSON.parse(text);
      const { data } = await post('/content-ops/templates/import', { ...pack, onDuplicate: 'rename' });
      toggleNotification({ type: 'success', message: `Imported ${data.imported} template(s)` });
      load();
    } catch (e) {
      toggleNotification({
        type: 'danger',
        message: e?.response?.data?.error?.message || e.message || 'Import failed',
      });
    }
  };

  if (loading) {
    return (
      <PluginLayout title="Templates & schedules" subtitle="Reusable operation templates and scheduled runs">
        <Loader>Loading…</Loader>
      </PluginLayout>
    );
  }

  return (
    <PluginLayout title="Templates & schedules" subtitle="Reusable operation templates and scheduled runs">
      <Box padding={4} marginBottom={6} background="neutral0" hasRadius shadow="filterShadow">
        <Flex justifyContent="space-between" alignItems="center" marginBottom={4} gap={4} wrap="wrap">
          <Typography variant="beta">Saved templates</Typography>
          <Flex gap={2}>
            <Button size="S" variant="secondary" onClick={exportTemplates}>
              Export pack (JSON)
            </Button>
            <Button size="S" variant="tertiary" onClick={() => document.getElementById('content-ops-template-import')?.click()}>
              Import pack
            </Button>
            <input
              id="content-ops-template-import"
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                importTemplates(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </Flex>
        </Flex>
        <Typography textColor="neutral600" variant="pi" marginBottom={4}>
          Move playbooks between Strapi projects (staging → production, or client to client) without retyping filters.
        </Typography>
        <Table colCount={5} rowCount={templates.length + 1}>
          <Thead>
            <Tr>
              <Th>Name</Th>
              <Th>Type</Th>
              <Th>Content type</Th>
              <Th>Field</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {templates.map((t) => (
              <Tr key={t.documentId}>
                <Td>{t.name}</Td>
                <Td>{t.operationType}</Td>
                <Td>{t.contentTypeUid}</Td>
                <Td>{t.fieldPath}</Td>
                <Td>
                  <Button size="S" variant="danger" onClick={() => removeTemplate(t.documentId)}>
                    Delete
                  </Button>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
        {!templates.length ? (
          <Typography marginTop={2} textColor="neutral600">
            Save templates from the Operations page after configuring an operation.
          </Typography>
        ) : null}
      </Box>

      <Box padding={4} marginBottom={6} background="neutral0" hasRadius shadow="filterShadow">
        <Typography variant="beta" marginBottom={4}>
          Schedule operation
        </Typography>
        <Flex direction="column" gap={4}>
          <Field.Root>
            <Field.Label>Template</Field.Label>
            <SingleSelect
              aria-label="Schedule template"
              value={scheduleForm.templateDocumentId}
              onChange={(v) => setScheduleForm({ ...scheduleForm, templateDocumentId: v })}
              placeholder="Select template"
            >
              {templates.map((t) => (
                <SingleSelectOption key={t.documentId} value={t.documentId}>
                  {t.name}
                </SingleSelectOption>
              ))}
            </SingleSelect>
          </Field.Root>
          <Field.Root>
            <Field.Label>Run at (local)</Field.Label>
            <TextInput
              type="datetime-local"
              value={scheduleForm.runAt}
              onChange={(e) => setScheduleForm({ ...scheduleForm, runAt: e.target.value })}
            />
          </Field.Root>
          <Field.Root>
            <Field.Label>Label</Field.Label>
            <TextInput value={scheduleForm.label} onChange={(e) => setScheduleForm({ ...scheduleForm, label: e.target.value })} />
          </Field.Root>
          <Button onClick={scheduleFromTemplate}>Schedule</Button>
        </Flex>
      </Box>

      <Box padding={4} background="neutral0" hasRadius shadow="filterShadow">
        <Typography variant="beta" marginBottom={4}>
          Scheduled runs
        </Typography>
        <Table colCount={4} rowCount={schedules.length + 1}>
          <Thead>
            <Tr>
              <Th>Label</Th>
              <Th>Run at</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {schedules.map((s) => (
              <Tr key={s.documentId}>
                <Td>{s.label}</Td>
                <Td>{s.runAt}</Td>
                <Td>{s.status}</Td>
                <Td>
                  {s.status === 'pending' ? (
                    <Button size="S" variant="secondary" onClick={() => cancelSchedule(s.documentId)}>
                      Cancel
                    </Button>
                  ) : (
                    '—'
                  )}
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </PluginLayout>
  );
};

export { TemplatesPage };