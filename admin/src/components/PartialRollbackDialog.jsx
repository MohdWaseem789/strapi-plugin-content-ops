import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Flex,
  Loader,
  Modal,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Typography,
} from '@strapi/design-system';

const PartialRollbackDialog = ({ open, publicId, get, onClose, onConfirm, applying }) => {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !publicId) return undefined;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setSelected(new Set());
      try {
        const { data } = await get(`/content-ops/operations/${publicId}/items`, {
          params: { itemStatus: 'success' },
        });
        if (!cancelled) setItems(data.results || []);
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, publicId, get]);

  const toggle = (targetDocumentId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(targetDocumentId)) next.delete(targetDocumentId);
      else next.add(targetDocumentId);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === items.length) setSelected(new Set());
    else setSelected(new Set(items.map((i) => i.targetDocumentId)));
  };

  if (!open) return null;

  return (
    <Modal.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Rollback selected entries</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Typography marginBottom={4} textColor="neutral600">
            Restore snapshot values only for the entries you select. The rest of the operation stays unchanged.
          </Typography>
          {loading ? (
            <Loader>Loading entries…</Loader>
          ) : (
            <Box maxHeight="320px" overflow="auto">
              <Table colCount={3} rowCount={items.length + 1}>
                <Thead>
                  <Tr>
                    <Th>
                      <Checkbox checked={items.length > 0 && selected.size === items.length} onCheckedChange={toggleAll} />
                    </Th>
                    <Th>Document ID</Th>
                    <Th>Locale</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {items.map((row) => (
                    <Tr key={`${row.targetDocumentId}-${row.locale}`}>
                      <Td>
                        <Checkbox
                          checked={selected.has(row.targetDocumentId)}
                          onCheckedChange={() => toggle(row.targetDocumentId)}
                        />
                      </Td>
                      <Td>{row.targetDocumentId}</Td>
                      <Td>{row.locale}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
              {!items.length ? (
                <Typography marginTop={2} textColor="neutral600">
                  No entries left to roll back for this operation.
                </Typography>
              ) : null}
            </Box>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Flex gap={2} justifyContent="flex-end">
            <Button variant="tertiary" onClick={onClose}>
              Cancel
            </Button>
            <Button disabled={!selected.size || applying} onClick={() => onConfirm([...selected])}>
              Roll back selected ({selected.size})
            </Button>
          </Flex>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  );
};

export { PartialRollbackDialog };