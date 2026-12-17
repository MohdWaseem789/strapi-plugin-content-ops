import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Field,
  Flex,
  SingleSelect,
  SingleSelectOption,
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

const ReportsPage = () => {
  const { get } = useFetchClient();
  const { toggleNotification } = useNotification();
  const [days, setDays] = useState('30');
  const [overview, setOverview] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const { data } = await get('/content-ops/reports/overview', { params: { days } });
      setOverview(data);
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to load reports' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [days]);

  const loadDetail = async (publicId) => {
    try {
      const { data } = await get(`/content-ops/operations/${publicId}/report`);
      setSelectedReport(data);
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to load operation report' });
    }
  };

  if (loading && !overview) {
    return (
      <PluginLayout title="Reports" subtitle="Operation analytics and breakdowns">
        <Loader>Loading reports…</Loader>
      </PluginLayout>
    );
  }

  return (
    <PluginLayout title="Reports" subtitle="Operation analytics and breakdowns (v1.1)">
      <Box padding={4} marginBottom={6} background="neutral0" hasRadius shadow="filterShadow">
        <Flex gap={4} alignItems="flex-end" marginBottom={4}>
          <Field.Root width="200px">
            <Field.Label>Period</Field.Label>
            <SingleSelect aria-label="Report period in days" value={days} onChange={setDays}>
              <SingleSelectOption value="7">7 days</SingleSelectOption>
              <SingleSelectOption value="30">30 days</SingleSelectOption>
              <SingleSelectOption value="90">90 days</SingleSelectOption>
            </SingleSelect>
          </Field.Root>
          <Button variant="secondary" onClick={loadOverview}>
            Refresh
          </Button>
        </Flex>
        <Typography marginBottom={2}>
          {overview?.operationCount ?? 0} operations — {overview?.itemsSucceeded ?? 0} items succeeded,{' '}
          {overview?.itemsFailed ?? 0} failed
        </Typography>
        <Typography textColor="neutral600">
          By status: {JSON.stringify(overview?.byStatus || {})} — By type: {JSON.stringify(overview?.byType || {})}
        </Typography>
      </Box>

      <Box padding={4} marginBottom={6} background="neutral0" hasRadius shadow="filterShadow">
        <Typography variant="beta" marginBottom={4}>
          Recent operations
        </Typography>
        <Table colCount={5} rowCount={(overview?.recent?.length || 0) + 1}>
          <Thead>
            <Tr>
              <Th>Label</Th>
              <Th>Type</Th>
              <Th>Status</Th>
              <Th>Affected</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {(overview?.recent || []).map((row) => (
              <Tr key={row.publicId}>
                <Td>{row.label || row.publicId.slice(0, 8)}</Td>
                <Td>{row.operationType}</Td>
                <Td>{row.status}</Td>
                <Td>{row.affectedTotal ?? '—'}</Td>
                <Td>
                  <Button size="S" variant="tertiary" onClick={() => loadDetail(row.publicId)}>
                    Details
                  </Button>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>

      {selectedReport ? (
        <Box padding={4} background="neutral0" hasRadius shadow="filterShadow">
          <Typography variant="beta" marginBottom={2}>
            Operation report: {selectedReport.label || selectedReport.publicId}
          </Typography>
          <Typography marginBottom={4}>Item breakdown: {JSON.stringify(selectedReport.itemBreakdown)}</Typography>
          {selectedReport.failureSamples?.length ? (
            <Table colCount={4} rowCount={selectedReport.failureSamples.length + 1}>
              <Thead>
                <Tr>
                  <Th>Document</Th>
                  <Th>Locale</Th>
                  <Th>Code</Th>
                  <Th>Message</Th>
                </Tr>
              </Thead>
              <Tbody>
                {selectedReport.failureSamples.map((f) => (
                  <Tr key={`${f.documentId}-${f.locale}`}>
                    <Td>{f.documentId}</Td>
                    <Td>{f.locale}</Td>
                    <Td>{f.errorCode}</Td>
                    <Td>{f.errorMessage}</Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          ) : (
            <Typography textColor="neutral600">No failure samples.</Typography>
          )}
        </Box>
      ) : null}
    </PluginLayout>
  );
};

export { ReportsPage };