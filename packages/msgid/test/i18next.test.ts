import i18nextLib from 'i18next'
import { describe, expect, it, vi } from 'vitest'
import { i18next } from '../src/i18next.js'
import { contract } from './contract.js'
import { messages, polishI18next } from './fixtures.js'

const instance = async (lng: string, translation: Record<string, string>) => {
  const i18n = i18nextLib.createInstance()
  await i18n.init({ lng, resources: { [lng]: { translation } } })
  return i18n
}

contract('msgid/i18next', async options => ({
  pl: i18next(await instance('pl', polishI18next), options),
  en: i18next(await instance('en', {}), options),
}))

describe('msgid/i18next onMissing with fallbackLng', () => {
  it('does not report a message that i18next found in a fallback language', async () => {
    const i18n = i18nextLib.createInstance()
    await i18n.init({
      lng: 'pl',
      fallbackLng: 'de',
      resources: {
        pl: { translation: {} },
        de: { translation: { 'test.greeting': 'Hallo, {{name}}' } },
      },
    })
    const onMissing = vi.fn()
    const translator = i18next(i18n, { onMissing })

    expect(translator.t(messages.greeting, { name: 'Ada' })).toBe('Hallo, Ada')
    expect(onMissing).not.toHaveBeenCalled()
    expect(translator.t(messages.pair, { a: 1, b: 2 })).toBe('1 and 2')
    expect(onMissing).toHaveBeenCalledWith({ id: 'test.pair', locale: 'pl', operation: 't' })
  })
})
