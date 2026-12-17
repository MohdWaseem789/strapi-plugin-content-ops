import { useEffect, useState } from 'react';
import { Field, SingleSelect, SingleSelectOption, Button, Flex } from '@strapi/design-system';
import { useFetchClient } from '@strapi/strapi/admin';

const TemplatePicker = ({ onApply }) => {
  const { get } = useFetchClient();
  const [templates, setTemplates] = useState([]);
  const [selected, setSelected] = useState('');

  useEffect(() => {
    get('/content-ops/templates').then(({ data }) => setTemplates(data.results || []));
  }, [get]);

  return (
    <Flex gap={2} alignItems="flex-end">
      <Field.Root flex={1}>
        <Field.Label>Load template</Field.Label>
        <SingleSelect
          aria-label="Load operation template"
          value={selected}
          onChange={setSelected}
          placeholder="Select template"
        >
          {templates.map((t) => (
            <SingleSelectOption key={t.documentId} value={t.documentId}>
              {t.name}
            </SingleSelectOption>
          ))}
        </SingleSelect>
      </Field.Root>
      <Button
        variant="secondary"
        disabled={!selected}
        onClick={() => {
          const tpl = templates.find((t) => t.documentId === selected);
          if (tpl) onApply(tpl);
        }}
      >
        Apply
      </Button>
    </Flex>
  );
};

export { TemplatePicker };