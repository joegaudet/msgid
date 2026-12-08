# msgid

## 1.0.1

### Patch Changes

- b391764: A count of `NaN` is not a plural count. `format()`, the gettext adapter and the i18next adapter
  now use the singular `message` for it, as the formatter copy in Joinery does.

## 1.0.0

### Major Changes

- 253525f: The first release of `msgid`, the translator contract shared by ember-joinery, ember-formwright
  and real-enums: its types, an English formatter, a pseudo-locale, adapters for gettext, i18next,
  FormatJS/ember-intl and Lingui, and the `msgid` catalog CLI.
