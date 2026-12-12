---
'msgid': minor
---

The `gettext`, `i18next`, `intl` and `lingui` adapters take an optional `onMissing` callback as a
second argument: `gettext(data, { onMissing })`. An adapter calls it with
`{ id, locale, operation: 't' }` once for each lookup that falls back to English. It never gets the
values or the text, an error it throws is dropped, and the rendered string does not change. The
types `AdapterOptions`, `MissingMessage` and `OnMissing` are exported from `msgid`.
