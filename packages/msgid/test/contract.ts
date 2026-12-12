import { beforeAll, describe, expect, it, vi } from 'vitest'
import {
  format,
  type AdapterOptions,
  type Message,
  type MissingMessage,
  type Translator,
} from '../src/index.js'
import { messages } from './fixtures.js'

type Translators = { pl: Translator; en: Translator }

/**
 * Each adapter, over its own catalog holding the Polish in fixtures.ts, plus an empty English one.
 * `setup` passes its options to the adapter.
 */
export function contract(
  name: string,
  setup: (options?: AdapterOptions) => Promise<Translators> | Translators,
) {
  describe(`${name}: the msgid contract`, () => {
    let pl: Translator
    let en: Translator
    beforeAll(async () => ({ pl, en } = await setup()))

    it('reports its locale', () => {
      expect(pl.locale).toBe('pl')
      expect(en.locale).toBe('en')
    })

    it('falls back to format() English when the catalog lacks a message or has it empty', () => {
      const cases: [Message, Record<string, unknown>?][] = [
        [messages.untranslated, { thing: 'milk & <eggs>' }],
        [messages.untranslated, {}],
        [messages.untranslated],
        [messages.ranked, { count: 3 }],
        [messages.ranked, { count: 1 }],
      ]
      for (const [m, values] of cases) expect(pl.t(m, values)).toBe(format(m, values))
      for (const [m, values] of cases) expect(en.t(m, values)).toBe(format(m, values))
    })

    it('translates, without escaping values', () => {
      expect(pl.t(messages.greeting, { name: 'Ada & <Bo>' })).toBe('Cześć, Ada & <Bo>')
    })

    it('interpolates placeholders in the translated order', () => {
      expect(pl.t(messages.pair, { a: 1, b: 2 })).toBe('2 i 1')
    })

    it('tells equal English apart by context', () => {
      expect(pl.t(messages.openVerb)).toBe('Otwórz')
      expect(pl.t(messages.openAdjective)).toBe('Otwarty')
    })

    it('picks among Polish plural forms', () => {
      const forms = [1, 2, 5, 12, 22].map(count => pl.t(messages.files, { count }))
      expect(forms).toEqual(['1 plik', '2 pliki', '5 plików', '12 plików', '22 pliki'])
    })

    it('picks English plural forms', () => {
      expect(en.t(messages.files, { count: 1 })).toBe('1 file')
      expect(en.t(messages.files, { count: 2 })).toBe('2 files')
    })

    it('does not take NaN as a count, so English uses the message', () => {
      expect(en.t(messages.files, { count: Number.NaN })).toBe(
        format(messages.files, { count: Number.NaN }),
      )
      expect(en.t(messages.files, { count: Number.NaN })).toMatch(/^NaN /)
    })
  })
  describe(`${name}: onMissing`, () => {
    const secret = 'ada@example.com'

    it('reports the id, the locale and the operation, once for each fall back to English', async () => {
      const onMissing = vi.fn<(missing: MissingMessage) => void>()
      const { pl, en } = await setup({ onMissing })

      // Lacking from the catalog, or held as an empty string.
      expect(pl.t(messages.untranslated, { thing: secret })).toBe(
        format(messages.untranslated, { thing: secret }),
      )
      expect(pl.t(messages.ranked, { count: 3 })).toBe(format(messages.ranked, { count: 3 }))
      expect(en.t(messages.files, { count: 2 })).toBe('2 files')

      expect(onMissing.mock.calls).toEqual([
        [{ id: 'test.untranslated', locale: 'pl', operation: 't' }],
        [{ id: 'test.ranked', locale: 'pl', operation: 't' }],
        [{ id: 'test.files', locale: 'en', operation: 't' }],
      ])
    })

    it('never passes the values or the text', async () => {
      const onMissing = vi.fn<(missing: MissingMessage) => void>()
      const { pl } = await setup({ onMissing })
      const text = pl.t(messages.untranslated, { thing: secret })

      expect(text).toContain(secret)
      expect(onMissing).toHaveBeenCalledTimes(1)
      expect(onMissing.mock.calls[0]).toHaveLength(1)
      expect(Object.keys(onMissing.mock.calls[0]![0]).sort()).toEqual(['id', 'locale', 'operation'])
      expect(JSON.stringify(onMissing.mock.calls)).not.toContain(secret)
    })

    it('does not report a message that has a translation', async () => {
      const onMissing = vi.fn<(missing: MissingMessage) => void>()
      const { pl } = await setup({ onMissing })

      expect(pl.t(messages.greeting, { name: 'Ada' })).toBe('Cześć, Ada')
      expect(pl.t(messages.files, { count: 5 })).toBe('5 plików')
      expect(onMissing).not.toHaveBeenCalled()
    })

    it('reports each miss of the same id: it does not deduplicate', async () => {
      const onMissing = vi.fn<(missing: MissingMessage) => void>()
      const { pl } = await setup({ onMissing })

      pl.t(messages.untranslated)
      pl.t(messages.untranslated)
      expect(onMissing).toHaveBeenCalledTimes(2)
    })

    it('still renders English when the callback throws', async () => {
      const onMissing = vi.fn(() => {
        throw new Error('the host callback failed')
      })
      const { pl } = await setup({ onMissing })

      expect(pl.t(messages.untranslated, { thing: 'milk' })).toBe("Don't forget milk")
      expect(onMissing).toHaveBeenCalledTimes(1)
    })

    it('renders the same text with no callback, with empty options and with a callback', async () => {
      const cases: [Message, Record<string, unknown>?][] = [
        [messages.untranslated, { thing: 'milk' }],
        [messages.ranked, { count: 3 }],
        [messages.greeting, { name: 'Ada' }],
        [messages.files, { count: 5 }],
      ]
      const render = ({ pl, en }: Translators) =>
        cases.flatMap(([m, values]) => [pl.t(m, values), en.t(m, values)])
      const plain = render(await setup())

      expect(render(await setup({}))).toEqual(plain)
      expect(render(await setup({ onMissing: () => {} }))).toEqual(plain)
    })
  })
}
