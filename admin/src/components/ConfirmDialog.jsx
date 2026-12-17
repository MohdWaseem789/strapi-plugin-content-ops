import {
  Modal,
  Typography,
  Button,
  Flex,
} from '@strapi/design-system';

const ConfirmDialog = ({ open, title, message, confirmLabel, cancelLabel, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <Modal.Root open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <Modal.Content aria-labelledby="content-ops-confirm-title">
        <Modal.Header>
          <Modal.Title id="content-ops-confirm-title">{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Typography>{message}</Typography>
        </Modal.Body>
        <Modal.Footer>
          <Flex justifyContent="flex-end" gap={2}>
            <Button variant="tertiary" onClick={onCancel}>
              {cancelLabel || 'Cancel'}
            </Button>
            <Button onClick={onConfirm}>{confirmLabel || 'Confirm'}</Button>
          </Flex>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  );
};

export { ConfirmDialog };