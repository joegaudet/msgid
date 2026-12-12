import type { I18n } from '@lingui/core'
import { format } from './format.js'
import { icu } from './icu.js'
import { reportMissing } from './missing.js'
import type { AdapterOptions, Message, Translator } from './types.js'

/** A translator over a Lingui `I18n`, keyed by message id (see `toIcuJson`). */
export function lingui(i18n: I18n, { onMissing }: AdapterOptions = {}): Translator {
  return {
    get locale() {
      return i18n.locale
    },
    t(message: Message, values: Record<string, unknown> = {}) {
      // An empty translation is '' (or [] once compiled); Lingui would render `message` for it.
      const text =
        Boolean(i18n.messages[message.id]?.length) &&
        i18n._({ id: message.id, message: icu(message), values })
      if (text) return text
      reportMissing(onMissing, message.id, i18n.locale)
      return format(message, values)
    },
  }
}
