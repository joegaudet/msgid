---
name: msgid
description: Translate the built-in strings of Ember Workbench libraries (Joinery, Formwright, Real Enums) and of your own component package with the msgid translator contract, its adapters (gettext, i18next, FormatJS/ember-intl, Lingui) and its catalog CLI. Use when an app needs another language, or when a component package adds a user-facing string.
---

# msgid

msgid is the shared translator contract. A library shows English strings ("Previous month",
"Submit", an enum label). An app plugs in its own i18n system once, and all the libraries use
it. gettext is first-class. i18next, FormatJS (and ember-intl) and Lingui work through adapters.

Guide: https://ember-workbench.dev/msgid/

## The contract

```ts
interface Message {
  id: string // `<library>.<component>.<name>`
  message: string // English, and the gettext msgid. Placeholders are `{name}`.
  plural?: string // English plural, chosen by `values.count`
  context?: string // gettext msgctxt
  description?: string // a note for translators
}

interface Translator {
  readonly locale: string
  t(message: Message, values?: Record<string, unknown>): string
}
```

An explicit argument wins, then the translator, then English.

## In an app

```sh
pnpm add msgid
```

Make a translator with an adapter: `gettext(catalog)` from `msgid/gettext`, `i18next(i18n)`
from `msgid/i18next`, `intl(intl)` from `msgid/intl`, or `lingui(i18n)` from `msgid/lingui`.

Ember: register it as `translator:main` in an instance initializer. Joinery and Formwright look
it up there.

```js
// app/instance-initializers/translator.js
import { intl } from 'msgid/intl'

export function initialize(owner) {
  owner.register('translator:main', intl(owner.lookup('service:intl')), { instantiate: false })
}

export default { initialize }
```

Real Enums: `setTranslator(gettext(pl))` from `@real-enums/core`, once at startup.

## Catalogs

```sh
msgid pot @ember-joinery/ember/messages > joinery.pot
msgid po2json pl.po --out translations/pl.json
msgid icu @ember-joinery/ember/messages --out translations/en.json
msgid i18next @ember-joinery/ember/messages --out locales/en/translation.json
```

`po2json` drops untranslated and fuzzy entries, so they fall back to English.

## In a component package

Each user-facing string in an Ember component package goes through the contract:

- Put each message in one `messages` module, at a `./messages` package export:
  `export const messages = { previousMonth: { id: 'my-lib.calendar.previous-month', message: 'Previous month' } } satisfies Record<string, Message>`.
  Do not define a message anywhere else.
- Find the translator with `getOwner(this)?.lookup('translator:main')`. With no translator,
  format the English yourself. The rules must match `format()` of msgid.
- Let an explicit argument (for example `@previousMonthLabel`) win over the translator.
- Do not add `msgid` as a runtime dependency. Declare the two types in the package.

## Tests

Register `pseudo()` from `msgid` as the translator. It wraps each string in `⟦…⟧` with accents.
Check that each string a component renders (text, `aria-label`, `title`, `placeholder`) is
wrapped. Read the strings with a Harnessed harness and `@harnessed-ts/should` matchers
(`await h.previous.label.should.equal(pseudo().t(messages.previousMonth))`), not raw `find` or
`assert.dom`.
