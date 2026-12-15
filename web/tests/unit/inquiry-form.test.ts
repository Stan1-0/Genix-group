// @vitest-environment jsdom
import './support/browser-stubs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { QuoteResult } from '@/inquiries/pipeline'

// The real Server Action loads Payload; sendInquiry takes the action as an argument, so tests never call it.
vi.mock('@/inquiries/actions', () => ({ submitQuote: vi.fn() }))

const { SEND_TIMEOUT_MS, SendTimeoutError, bringFormIntoView, createFormStatus, fieldsNeedAttention, sendFailedMessage, sendInquiry, setFieldError } = await import(
  '@/components/motion/inquiry-form'
)

const anyPhone = '(555) 010-0000'
const anyStyle = 'margin-top:12px'

function formWith(fields: Record<string, string>) {
  const form = document.createElement('form')
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.name = name
    input.value = value
    form.append(input)
  }
  return form
}

function statusElement() {
  const el = document.createElement('p')
  el.className = 'sr-only'
  el.tabIndex = -1
  document.body.append(el)
  return el
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  document.body.replaceChildren()
})

describe('sendInquiry', () => {
  it('posts the form fields marked as a script post', async () => {
    const send = vi.fn(async (_prev: null, _formData: FormData): Promise<QuoteResult> => ({ ok: true, reference: 'GX-1', inquiryId: 1 }))

    const result = await sendInquiry(formWith({ name: 'Ada' }), send)

    expect(result).toEqual({ ok: true, reference: 'GX-1', inquiryId: 1 })
    const sent = send.mock.calls[0][1]
    expect(sent.get('name')).toBe('Ada')
    expect(sent.get('js')).toBe('1')
  })

  it('rejects with SendTimeoutError when the server does not answer in time', async () => {
    const send = () => new Promise<QuoteResult>(() => {})

    const result = sendInquiry(formWith({}), send)
    vi.advanceTimersByTime(SEND_TIMEOUT_MS)

    await expect(result).rejects.toBeInstanceOf(SendTimeoutError)
  })

  it('passes on a failure from the server action', async () => {
    const send = () => Promise.reject(new TypeError('Failed to fetch'))

    await expect(sendInquiry(formWith({}), send)).rejects.toThrow('Failed to fetch')
  })

  it('leaves no timer running after an answer', async () => {
    const send = async (): Promise<QuoteResult> => ({ ok: false, error: 'server' })

    await sendInquiry(formWith({}), send)

    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('sendFailedMessage', () => {
  it('asks a rate-limited user to call', () => {
    expect(sendFailedMessage('rate', anyPhone)).toBe(`Too many requests. Please call us at ${anyPhone}.`)
  })

  it('offers to retry after a server error, and when the reason is unknown', () => {
    expect(sendFailedMessage('server', anyPhone)).toBe(`Couldn't send. Try again, or call ${anyPhone}.`)
    expect(sendFailedMessage(undefined, anyPhone)).toBe(`Couldn't send. Try again, or call ${anyPhone}.`)
  })
})

describe('fieldsNeedAttention', () => {
  it('uses the singular for one field and the plural otherwise', () => {
    expect(fieldsNeedAttention(1)).toBe('1 field needs attention.')
    expect(fieldsNeedAttention(3)).toBe('3 fields need attention.')
  })
})

describe('createFormStatus', () => {
  it('shows a message on screen with the visible style and focuses it', () => {
    const el = statusElement()
    const sut = createFormStatus(el, anyStyle)

    sut.show('Offline')

    expect(el.textContent).toBe('Offline')
    expect(el.classList.contains('sr-only')).toBe(false)
    expect(el.style.marginTop).toBe('12px')
    expect(document.activeElement).toBe(el)
  })

  it('announces only after clearing, so a repeated message is read again', () => {
    const el = statusElement()
    el.textContent = 'Saved'
    const sut = createFormStatus(el)

    sut.announce('Saved')

    expect(el.textContent).toBe('')
    vi.runAllTimers()
    expect(el.textContent).toBe('Saved')
  })

  it('reports invalid fields to screen readers only, hiding a visible message', () => {
    const el = statusElement()
    const sut = createFormStatus(el, anyStyle)
    sut.show('Offline')

    sut.reportInvalid(2)
    vi.runAllTimers()

    expect(el.textContent).toBe('2 fields need attention.')
    expect(el.classList.contains('sr-only')).toBe(true)
    expect(el.hasAttribute('style')).toBe(false)
  })

  it('clears the message when no field is invalid, cancelling a pending announcement', () => {
    const el = statusElement()
    const sut = createFormStatus(el)
    sut.reportInvalid(1)

    sut.reportInvalid(0)
    vi.runAllTimers()

    expect(el.textContent).toBe('')
  })

  it('keeps inline styles it does not own when no visible style is given', () => {
    const el = statusElement()
    el.style.color = 'red'
    const sut = createFormStatus(el)

    sut.show('Offline')
    sut.reset()

    expect(el.style.color).toBe('red')
  })

  it('reset returns to the hidden, empty server-rendered state', () => {
    const el = statusElement()
    const sut = createFormStatus(el, anyStyle)
    sut.show('Offline')
    sut.announce('pending')

    sut.reset()
    vi.runAllTimers()

    expect(el.textContent).toBe('')
    expect(el.classList.contains('sr-only')).toBe(true)
    expect(el.hasAttribute('style')).toBe(false)
  })
})

describe('setFieldError', () => {
  function field() {
    document.body.innerHTML = '<div class="field"><input id="qName"><p id="qNameErr"></p></div>'
    return document.getElementById('qName') as HTMLInputElement
  }

  it('shows the message and marks the input and its field invalid', () => {
    const input = field()

    setFieldError(input, 'Enter your name.')

    expect(document.getElementById('qNameErr')!.textContent).toBe('Enter your name.')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.closest('.field')!.classList.contains('invalid')).toBe(true)
  })

  it('clears all three with an empty message', () => {
    const input = field()
    setFieldError(input, 'Enter your name.')

    setFieldError(input, '')

    expect(document.getElementById('qNameErr')!.textContent).toBe('')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    expect(input.closest('.field')!.classList.contains('invalid')).toBe(false)
  })

  it('marks a pill group invalid even without a message element', () => {
    document.body.innerHTML = '<fieldset class="pills" id="hqProject"></fieldset>'
    const group = document.getElementById('hqProject')!

    setFieldError(group, "Choose what we're building.")

    expect(group.classList.contains('invalid')).toBe(true)
  })
})

describe('bringFormIntoView', () => {
  function formAt(top: number) {
    const form = document.createElement('form')
    form.getBoundingClientRect = () => ({ top }) as DOMRect
    form.scrollIntoView = vi.fn()
    return form
  }

  it('scrolls a form that has gone up under the sticky header', () => {
    const form = formAt(75)

    bringFormIntoView(form)

    expect(form.scrollIntoView).toHaveBeenCalled()
  })

  it('leaves a form that starts at or below the header alone', () => {
    const form = formAt(76)

    bringFormIntoView(form)

    expect(form.scrollIntoView).not.toHaveBeenCalled()
  })
})
