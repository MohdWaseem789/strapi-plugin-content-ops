import { useState } from 'react';
import { Button, Field, Flex, SingleSelect, SingleSelectOption, Textarea } from '@strapi/design-system';

const ContentScopeFields = ({
  meta,
  contentTypeUid,
  onContentTypeChange,
  locale,
  onLocaleChange,
  statusScope,
  onStatusChange,
  filterJson,
  onFilterChange,
  showFilter = true,
}) => {
  const [filterOpen, setFilterOpen] = useState(false);
  if (!meta) return null;
  return (
    <>
      <Field.Root>
        <Field.Label>Content type</Field.Label>
        <SingleSelect aria-label="Content type" value={contentTypeUid} onChange={onContentTypeChange}>
          {meta.contentTypes.map((c) => (
            <SingleSelectOption key={c.uid} value={c.uid}>
              {c.displayName}
            </SingleSelectOption>
          ))}
        </SingleSelect>
      </Field.Root>
      <Flex gap={4}>
        <Field.Root flex={1}>
          <Field.Label>Locale</Field.Label>
          <Field.Hint>
            Choose &quot;All locales&quot; for the same find/replace across every language; diff CSV exports are sorted by
            locale.
          </Field.Hint>
          <SingleSelect aria-label="Locale scope" value={locale} onChange={onLocaleChange}>
            <SingleSelectOption value="*">All locales (i18n campaign)</SingleSelectOption>
            {(meta.locales || ['en']).map((l) => (
              <SingleSelectOption key={l} value={l}>
                {l}
              </SingleSelectOption>
            ))}
          </SingleSelect>
        </Field.Root>
        <Field.Root flex={1}>
          <Field.Label>Publication status</Field.Label>
          <SingleSelect aria-label="Publication status" value={statusScope} onChange={onStatusChange}>
            <SingleSelectOption value="draft">Draft</SingleSelectOption>
            <SingleSelectOption value="published">Published</SingleSelectOption>
          </SingleSelect>
        </Field.Root>
      </Flex>
      {showFilter ? (
        <Flex direction="column" gap={2} alignItems="flex-start">
          {!filterOpen ? (
            <Button size="S" variant="tertiary" onClick={() => setFilterOpen(true)}>
              Add entry filter (optional)
            </Button>
          ) : (
            <Field.Root width="100%">
              <Field.Label>Entry filter (JSON)</Field.Label>
              <Field.Hint>
                Limit which entries are included — same format as Strapi Content API filters. Leave {'{}'} to include all
                entries in the selected locale and status.
              </Field.Hint>
              <Textarea
                aria-label="Entry filter JSON"
                value={filterJson}
                onChange={(e) => onFilterChange(e.target.value)}
              />
            </Field.Root>
          )}
        </Flex>
      ) : null}
    </>
  );
};

export { ContentScopeFields };