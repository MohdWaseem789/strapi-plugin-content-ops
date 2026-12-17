import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Flex,
  Typography,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Loader,
} from '@strapi/design-system';
import { useFetchClient, useNotification } from '@strapi/strapi/admin';
import { PluginLayout } from '../components/PluginLayout';
import { ContentScopeFields } from '../components/ContentScopeFields';
import { useContentOpsMeta } from '../hooks/useContentOpsMeta';

const ExplorerPage = () => {
  const { get } = useFetchClient();
  const { toggleNotification } = useNotification();
  const { meta, loading } = useContentOpsMeta();
  const [contentTypeUid, setContentTypeUid] = useState('');
  const [locale, setLocale] = useState('*');
  const [statusScope, setStatusScope] = useState('draft');
  const [filterJson, setFilterJson] = useState('{}');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (meta?.contentTypes?.[0] && !contentTypeUid) {
      setContentTypeUid(meta.contentTypes[0].uid);
    }
  }, [meta, contentTypeUid]);

  const browse = async (nextPage = 1) => {
    if (!contentTypeUid) return;
    setBusy(true);
    try {
      JSON.parse(filterJson);
    } catch {
      toggleNotification({ type: 'danger', message: 'Filter must be valid JSON' });
      setBusy(false);
      return;
    }
    try {
      const { data: result } = await get(`/content-ops/explore/${encodeURIComponent(contentTypeUid)}`, {
        params: { page: nextPage, pageSize: 25, locale, status: statusScope, filter: filterJson },
      });
      setData(result);
      setPage(nextPage);
    } catch (e) {
      toggleNotification({ type: 'danger', message: e?.response?.data?.error?.message || 'Browse failed' });
    } finally {
      setBusy(false);
    }
  };

  const ct = meta?.contentTypes?.find((c) => c.uid === contentTypeUid);
  const displayKeys = data?.rows?.[0]
    ? Object.keys(data.rows[0]).filter((k) => !['documentId', 'locale', 'updatedAt'].includes(k))
    : [];

  if (loading) {
    return (
      <PluginLayout title="Content explorer" subtitle="Browse and filter entries before bulk operations">
        <Loader>Loading…</Loader>
      </PluginLayout>
    );
  }

  return (
    <PluginLayout title="Content explorer" subtitle="Browse and filter entries before bulk operations">
      <Box padding={4} background="neutral0" hasRadius shadow="filterShadow">
        <Flex direction="column" gap={4} alignItems="stretch">
          <ContentScopeFields
            meta={meta}
            contentTypeUid={contentTypeUid}
            onContentTypeChange={setContentTypeUid}
            locale={locale}
            onLocaleChange={setLocale}
            statusScope={statusScope}
            onStatusChange={setStatusScope}
            filterJson={filterJson}
            onFilterChange={setFilterJson}
          />
          <Flex gap={2}>
            <Button onClick={() => browse(1)} loading={busy}>
              Browse entries
            </Button>
            <Button
              variant="tertiary"
              onClick={() => {
                navigator.clipboard?.writeText(filterJson);
                toggleNotification({ type: 'info', message: 'Filter copied — paste into Operations' });
              }}
            >
              Copy filter for Operations
            </Button>
          </Flex>
        </Flex>
      </Box>

      {data ? (
        <Box padding={4} marginTop={6} background="neutral0" hasRadius shadow="filterShadow">
          <Typography variant="beta" marginBottom={4}>
            {ct?.displayName} — {data.total} entries
          </Typography>
          <Table colCount={4 + displayKeys.length} rowCount={(data.rows?.length || 0) + 1}>
            <Thead>
              <Tr>
                <Th>Document</Th>
                <Th>Locale</Th>
                {displayKeys.map((k) => (
                  <Th key={k}>{k}</Th>
                ))}
                <Th>Updated</Th>
              </Tr>
            </Thead>
            <Tbody>
              {(data.rows || []).map((row) => (
                <Tr key={`${row.documentId}-${row.locale}`}>
                  <Td>{row.documentId}</Td>
                  <Td>{row.locale}</Td>
                  {displayKeys.map((k) => (
                    <Td key={k}>{String(row[k] ?? '')}</Td>
                  ))}
                  <Td>{row.updatedAt || '—'}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Flex gap={2} marginTop={4}>
            <Button variant="secondary" disabled={page <= 1 || busy} onClick={() => browse(page - 1)}>
              Previous
            </Button>
            <Button variant="secondary" disabled={busy || page * data.pageSize >= data.total} onClick={() => browse(page + 1)}>
              Next
            </Button>
          </Flex>
        </Box>
      ) : null}
    </PluginLayout>
  );
};

export { ExplorerPage };