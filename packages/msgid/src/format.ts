import type { Message } from './types.js'

/** A plural count: a number that is not NaN. */
export const isCount = (value: unknown): value is number =>
  typeof value === 'number' && !Number.isNaN(value)

/** The reference English formatter. Each library's copy must match it. */
export function format(
  message: Message,
  values: Record<string, unknown> = {},
  locale = 'en',
): string {
  const { count } = values
  const text =
    message.plural !== undefined &&
    isCount(count) &&
    new Intl.PluralRules(locale).select(count) !== 'one'
      ? message.plural
      : message.message
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : placeholder,
  )
}
