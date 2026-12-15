'use client'
import { enhancePhotos } from './hu-photos'
import { useEnhance } from './useEnhance'
import { VISIBLE_STATUS_STYLE, bringFormIntoView, createFormStatus, sendFailedMessage, sendInquiry, setFieldError } from './inquiry-form'
import { serverErrorMessage } from '@/inquiries/messages'
import { isEmail, isPhone, isZip } from '@/inquiries/rules'

/** Room left between the sticky header and the form when a step swap scrolls it back into view. */
const GAP_BELOW_HEADER = 16

/** Home Upgrade quote form from design/js/hu-quote-form.js: tap-to-pick pills, two steps,
    inline validation and photos (see hu-photos.ts). Send waits for photo uploads still in
    flight, then posts through the submitQuote Server Action and shows the reference it returns
    (or the server's field errors / a rate-limit or error message). In offline mode
    (data-send-mode="offline") Send shows the call/email message instead and posts nothing. */
export function HuQuoteForm() {
  useEnhance((signal) => {
    const form = document.getElementById('hu-quote-form') as HTMLFormElement | null
    if (!form) return
    const $ = (id: string) => document.getElementById(id) as HTMLInputElement
    const step1 = form.querySelector<HTMLElement>('[data-step="1"]')!
    const step2 = form.querySelector<HTMLElement>('[data-step="2"]')!
    const steps = $('hqSteps') as unknown as HTMLElement
    const status = createFormStatus($('hqStatus'), VISIBLE_STATUS_STYLE)
    const callTime = $('hqCallTime') as unknown as HTMLElement
    const send = $('hqSend') as unknown as HTMLButtonElement
    const sendHTML = send.innerHTML

    // the element that takes focus for an error: a group's first pill
    const focusTarget = (el: HTMLElement) => (el.matches('fieldset') ? el.querySelector<HTMLElement>('input:checked, input')! : el)
    function report(bad: HTMLElement[]) {
      status.reportInvalid(bad.length)
      if (!bad.length) return true
      focusTarget(bad[0]).focus()
      return false
    }

    function goStep(n: number) {
      step1.hidden = n !== 1
      step2.hidden = n !== 2
      steps.children[1].classList.toggle('on', n === 2)
      bringFormIntoView(form!, GAP_BELOW_HEADER)
      ;(n === 2 ? $('hqStep2Title') : $('hqStep1Title')).focus({ preventScroll: true })
    }

    // ---- best time to call: only once there's a phone number ----
    function syncCallTime() {
      const has = $('hqPhone').value.trim() !== ''
      if (!has) callTime.querySelectorAll('input').forEach((r) => { r.checked = false })
      callTime.hidden = !has
    }

    form.addEventListener('change', (e) => {
      const group = (e.target as HTMLElement).closest<HTMLElement>('.pills')
      if (group && group.id !== 'hqCallTime') setFieldError(group, '')
    }, { signal })
    form.addEventListener('input', (e) => {
      const t = e.target as HTMLInputElement
      if (t.id === 'hqZip') {
        const filtered = t.value.replace(/\D/g, '').slice(0, 5)
        if (filtered !== t.value) t.value = filtered
      }
      if (t.id === 'hqPhone') syncCallTime()
      if (t.id === 'hqPhone' || t.id === 'hqEmail') { setFieldError($('hqPhone'), ''); setFieldError($('hqEmail'), '') }
      else if (t.closest && t.closest('.field') && document.getElementById(t.id + 'Err')) setFieldError(t, '')
    }, { signal })

    // ---- checks ----
    const picked = (name: string) => form.querySelector(`input[name="${name}"]:checked`)
    function checkStep1() {
      const bad: HTMLElement[] = []
      for (const [id, name, msg] of [
        ['hqProject', 'project', "Choose what we're building."],
        ['hqProperty', 'property', 'Choose home or business.'],
        ['hqTiming', 'timing', "Choose when you'd like to start."],
      ] as const) {
        const m = picked(name) ? '' : msg
        setFieldError($(id), m); if (m) bad.push($(id))
      }
      const zip = $('hqZip')
      const zipMsg = isZip(zip.value) ? '' : 'Enter a 5-digit ZIP code.'
      setFieldError(zip, zipMsg); if (zipMsg) bad.push(zip)
      return report(bad)
    }
    function checkStep2() {
      const bad: HTMLElement[] = []
      const notes = $('hqNotes')
      const notesMsg = notes.value.trim().length >= 10 ? '' : 'Tell us a little about the space.'
      setFieldError(notes, notesMsg); if (notesMsg) bad.push(notes)
      const name = $('hqName')
      const nameMsg = name.value.trim() ? '' : 'Enter your name.'
      setFieldError(name, nameMsg); if (nameMsg) bad.push(name)
      const phone = $('hqPhone'), email = $('hqEmail')
      const p = phone.value.trim(), m = email.value.trim()
      const neither = !p && !m ? 'Add a phone number or an email so we can reply.' : ''
      const phoneMsg = neither || (p && !isPhone(p) ? 'Enter a phone number with area code.' : '')
      const emailMsg = m && !isEmail(m) ? 'Enter an email like name@company.com.' : ''
      setFieldError(phone, phoneMsg); if (phoneMsg) bad.push(phone)
      setFieldError(email, emailMsg); if (emailMsg) bad.push(email)
      return report(bad)
    }

    const photos = enhancePhotos(form, status.announce, signal)

    // ---- steps and sending ----
    let sending = false
    async function sendRequest() {
      const phone = form!.dataset.phone || null
      sending = true
      send.disabled = true
      try {
        if (photos.hasUploadsInFlight()) {
          send.textContent = 'Uploading photos…'
          await photos.waitForUploads()
        }
        const r = await sendInquiry(form!)
        if (r.ok) {
          status.reset() // focusing #hqSent already reads the confirmation
          step1.hidden = true
          step2.hidden = true
          steps.hidden = true
          $('hqRef').textContent = r.reference
          $('hqSent').hidden = false
          photos.releasePreviews()
          bringFormIntoView(form!, GAP_BELOW_HEADER)
          $('hqSent').focus({ preventScroll: true })
          return
        }
        if (r.fieldErrors) {
          const ids: Record<string, string> = { project: 'hqProject', property: 'hqProperty', timing: 'hqTiming', zip: 'hqZip', notes: 'hqNotes', name: 'hqName', phone: 'hqPhone', email: 'hqEmail' }
          const bad = Object.keys(ids).filter((k) => r.fieldErrors![k]).map((k) => { const el = $(ids[k]); setFieldError(el, r.fieldErrors![k]); return el as HTMLElement })
          if (bad.some((el) => step1.contains(el))) goStep(1)
          if (bad.length) { report(bad.filter((el) => !el.closest('[hidden]'))); return }
          status.show(serverErrorMessage(phone)) // an error for a field the form doesn't show
          return
        }
        status.show(sendFailedMessage(r.error, phone))
      } catch {
        status.show(serverErrorMessage(phone)) // network failure or no answer in time
      } finally {
        send.innerHTML = sendHTML
        send.disabled = false
        sending = false
      }
    }

    $('hqNext').addEventListener('click', () => { if (checkStep1()) goStep(2) }, { signal })
    $('hqBack').addEventListener('click', () => goStep(1), { signal })
    form.addEventListener('submit', (e) => {
      e.preventDefault(); e.stopImmediatePropagation() // stop React's own form-action handling: only this path posts
      if (sending) return
      if (step2.hidden) { if (checkStep1()) goStep(2); return } // Enter pressed in step 1
      if (!checkStep2()) return
      if ($('hqHp').value) return // bots fill the hidden field (the server checks it too)
      if (form.dataset.sendMode === 'offline') {
        // The deployment can't take requests: never pretend the request was received.
        status.show(form.dataset.offlineMessage ?? '')
        return
      }
      void sendRequest()
    }, { signal })

    // ---- start: JS mode shows one step at a time ----
    form.noValidate = true // JS mode uses the inline validation; no-JS keeps the browser's own checks
    $('hqT').value = String(Date.now()) // the server's "too fast" guard
    step2.hidden = true
    syncCallTime()

    // Back to the server-rendered (no-JS) state, so a StrictMode re-run starts clean.
    return () => {
      $('hqT').value = ''
      status.reset()
      form.noValidate = false
      step1.hidden = false
      step2.hidden = false
      steps.hidden = false
      steps.children[1].classList.remove('on')
      callTime.hidden = true
      $('hqSent').hidden = true
      send.innerHTML = sendHTML
      send.disabled = false
      photos.reset()
    }
  })
  return null
}
