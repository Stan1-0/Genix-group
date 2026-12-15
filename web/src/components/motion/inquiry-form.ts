import { submitQuote } from '@/inquiries/actions'
import { rateLimitedMessage, serverErrorMessage } from '@/inquiries/messages'
import type { QuoteResult } from '@/inquiries/pipeline'

/** Behaviour shared by the script-enhanced inquiry forms (Logistics quote, Home Upgrade quote, Hub contact). */

export const SEND_TIMEOUT_MS = 15_000
/** Screen readers skip a live region whose text didn't change, so a repeat is cleared first and set after this delay. */
const ANNOUNCE_DELAY_MS = 50
/** Inline style for a status message made visible on the Logistics and Home Upgrade quote forms. */
export const VISIBLE_STATUS_STYLE = 'margin-top:12px;font-weight:600'

export class SendTimeoutError extends Error {
  constructor() {
    super(`No answer within ${SEND_TIMEOUT_MS} ms`)
    this.name = 'SendTimeoutError'
  }
}

type Send = (prev: null, formData: FormData) => Promise<QuoteResult>

/** Posts the form through the submitQuote Server Action as a script post (`js=1`).
    Rejects with SendTimeoutError when there is no answer within SEND_TIMEOUT_MS. */
export async function sendInquiry(form: HTMLFormElement, send: Send = submitQuote): Promise<QuoteResult> {
  const formData = new FormData(form)
  formData.set('js', '1')
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new SendTimeoutError()), SEND_TIMEOUT_MS) })
  try {
    return await Promise.race([send(null, formData), timeout])
  } finally {
    clearTimeout(timer)
  }
}

/** The visible message for a request the server refused (rate limit) or could not handle. */
export const sendFailedMessage = (error: 'rate' | 'server' | undefined, phone: string | null) =>
  error === 'rate' ? rateLimitedMessage(phone) : serverErrorMessage(phone)

export const fieldsNeedAttention = (count: number) => (count === 1 ? '1 field needs attention.' : `${count} fields need attention.`)

export type FormStatus = ReturnType<typeof createFormStatus>

/**
 * The form's status line: normally a screen-reader-only live region, made visible for a message the
 * user must see (offline, rate limit, server error). `visibleStyle` is inline CSS applied while visible.
 */
export function createFormStatus(el: HTMLElement, visibleStyle = '') {
  let timer: ReturnType<typeof setTimeout> | undefined
  const clear = () => {
    clearTimeout(timer)
    el.textContent = ''
  }
  const hide = () => {
    el.classList.add('sr-only')
    if (visibleStyle) el.removeAttribute('style')
  }
  const announce = (message: string) => {
    clear()
    timer = setTimeout(() => { el.textContent = message }, ANNOUNCE_DELAY_MS)
  }
  return {
    /** Shows a message on screen and moves focus to it. */
    show(message: string) {
      clearTimeout(timer)
      el.classList.remove('sr-only')
      if (visibleStyle) el.style.cssText = visibleStyle
      el.textContent = message
      el.focus()
    },
    hide,
    clear,
    /** Reads a message to screen readers without moving focus. */
    announce,
    /** Hides any visible message and announces how many fields are invalid (clears it when none are). */
    reportInvalid(count: number) {
      hide()
      if (count) announce(fieldsNeedAttention(count))
      else clear()
    },
    /** Back to the server-rendered state: hidden and empty. */
    reset() {
      hide()
      clear()
    },
  }
}
