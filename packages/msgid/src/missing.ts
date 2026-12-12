import type { OnMissing } from './types.js'

/**
 * Tells the host that a translator fell back to English. A callback that throws must not break
 * rendering, so its error is dropped.
 */
export function reportMissing(onMissing: OnMissing | undefined, id: string, locale: string): void {
  if (!onMissing) return
  try {
    onMissing({ id, locale, operation: 't' })
  } catch {
    // The host's callback failed; the string still renders.
  }
}
