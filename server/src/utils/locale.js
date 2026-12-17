'use strict';

function getDefaultLocaleCode(strapi) {
  try {
    const locale = strapi.plugin('i18n')?.service('locales')?.getDefaultLocale?.();
    if (locale?.code) return locale.code;
  } catch {
    /* i18n optional */
  }
  return 'en';
}

/** Locale stored on operation items and used for document API calls. */
function resolveEntryLocale(doc, localeScope, strapi) {
  if (doc?.locale) return doc.locale;
  if (localeScope && localeScope !== '*') return localeScope;
  return getDefaultLocaleCode(strapi);
}

function resolveItemLocale(item, op, snapRow, strapi) {
  if (item?.locale) return item.locale;
  if (snapRow?.locale) return snapRow.locale;
  if (op?.localeScope && op.localeScope !== '*') return op.localeScope;
  return getDefaultLocaleCode(strapi);
}

function documentQueryLocale(locale) {
  return locale ? { locale } : {};
}

module.exports = { resolveEntryLocale, resolveItemLocale, documentQueryLocale, getDefaultLocaleCode };