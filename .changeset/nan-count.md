---
'msgid': patch
---

A count of `NaN` is not a plural count. `format()`, the gettext adapter and the i18next adapter
now use the singular `message` for it, as the formatter copy in Joinery does.
