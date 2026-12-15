'use client'
import { useEnhance } from './useEnhance'
import { createFormStatus, sendFailedMessage, sendInquiry } from './inquiry-form'
import { parseHubMessage } from '@/inquiries/forms/hub'
import { serverErrorMessage } from '@/inquiries/messages'

const ORDER = ['name', 'email', 'phone', 'about', 'message'] as const
type Key = (typeof ORDER)[number]
const FIELD_ID: Record<Key, string> = { about: 'hcAbout', name: 'hcName', email: 'hcEmail', phone: 'hcPhone', message: 'hcMessage' }

/** Hub Contact form (design/hub-contact.html): validates with the same parser as the server, sends through
    submitQuote and shows the reference in place. Offline mode shows the call/email message and posts nothing. */
export function HubContactForm() {
  useEnhance((signal) => {
    const form = document.getElementById('message') as HTMLFormElement | null
    if (!form) return
    const $ = (id: string) => document.getElementById(id) as HTMLElement
    const status = createFormStatus($('hcStatus'))
    const sent = $('hcSent')
    const hidden: HTMLElement[] = []
    const focusTarget = (k: Key) => (k === 'about' ? form.querySelector<HTMLInputElement>('input[name="about"]')! : $(FIELD_ID[k]))

    function setErr(k: Key, msg: string) {
      $(FIELD_ID[k] + 'Err').textContent = msg
      const el = $(FIELD_ID[k]) // for "about" this is the fieldset
      if (msg) el.setAttribute('aria-invalid', 'true')
      else el.removeAttribute('aria-invalid')
      ;(k === 'about' ? el : el.closest('.field'))!.classList.toggle('invalid', !!msg)
    }
    function raw() {
      const fd = new FormData(form!)
      return Object.fromEntries(ORDER.map((k) => [k, fd.get(k) ?? '']))
    }
    function show(errors: Record<string, string | undefined>) {
      ORDER.forEach((k) => setErr(k, errors[k] ?? ''))
      const bad = ORDER.filter((k) => errors[k])
      status.reportInvalid(bad.length)
      if (bad.length) focusTarget(bad[0]).focus()
    }

    form.addEventListener('input', (e) => {
      const t = e.target as HTMLInputElement
      const k = t.name === 'about' ? 'about' : ORDER.find((o) => FIELD_ID[o] === t.id)
      if (k) setErr(k, '')
    }, { signal })

    form.addEventListener('submit', (e) => {
      e.preventDefault(); e.stopImmediatePropagation() // stop React's own form-action handling: only this path posts
      const parsed = parseHubMessage(raw())
      if (!parsed.ok) { show(parsed.errors); return }
      show({})
      if (($('hcHp') as HTMLInputElement).value) return // bots fill the hidden field (the server checks too)
      if (form.dataset.sendMode === 'offline') { status.show(form.dataset.offlineMessage ?? ''); return }
      const send = $('hcSend') as HTMLButtonElement
      send.disabled = true
      const phone = form.dataset.phone || null
      sendInquiry(form)
        .then((r) => {
          if (r.ok) {
            status.reset()
            for (const el of form.querySelectorAll<HTMLElement>(':scope > :not(#hcSent):not(#hcStatus):not(input[type="hidden"])')) { el.hidden = true; hidden.push(el) }
            $('hcRef').textContent = r.reference
            sent.hidden = false
            sent.focus()
            return
          }
          if (r.fieldErrors) { show(r.fieldErrors); return }
          status.show(sendFailedMessage(r.error, phone))
        })
        .catch(() => status.show(serverErrorMessage(phone))) // network failure or no answer in time
        .finally(() => { send.disabled = false })
    }, { signal })

    form.noValidate = true // JS mode uses the inline messages; no-JS keeps native validation
    ;($('hcT') as HTMLInputElement).value = String(Date.now()) // the server's "too fast" guard
    // Back to the server-rendered (no-JS) state, so a StrictMode re-run starts clean.
    return () => {
      form.noValidate = false
      ;($('hcT') as HTMLInputElement).value = ''
      status.reset()
      for (const el of hidden) el.hidden = false
      sent.hidden = true
      ORDER.forEach((k) => setErr(k, ''))
    }
  })
  return null
}
