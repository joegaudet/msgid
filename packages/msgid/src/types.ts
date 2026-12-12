/** A built-in string. */
export interface Message {
  /** Stable key, `<library>.<component>.<name>`: `joinery.calendar.previousMonth`. */
  id: string
  /** English text, and the gettext msgid. Placeholders are `{name}`. */
  message: string
  /** English plural, and the gettext msgid_plural. Chosen by `values.count`. */
  plural?: string
  /** gettext msgctxt, to tell apart equal English strings with different meanings. */
  context?: string
  /** A note for translators (gettext `#.` comment, ICU description). */
  description?: string
}

export interface Translator {
  /** BCP 47 locale. In Ember, make it tracked so a locale change re-renders. */
  readonly locale: string
  /** The translated, interpolated string. Falls back to English itself when it has none. */
  t(message: Message, values?: Record<string, unknown>): string
}

/** A lookup that found no translation. Never holds the values or the text. */
export interface MissingMessage {
  /** The `id` of the message. */
  id: string
  /** The locale of the translator at the time of the lookup. */
  locale: string
  /** The translator method that did the lookup. */
  operation: 't'
}

/** Called by an adapter each time it falls back to English. Not part of the contract. */
export type OnMissing = (missing: MissingMessage) => void

/** Options of the adapters (`gettext`, `i18next`, `intl`, `lingui`). */
export interface AdapterOptions {
  /** Called once for each lookup that falls back to English. What it throws is dropped. */
  onMissing?: OnMissing
}
