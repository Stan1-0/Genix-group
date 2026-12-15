/**
 * The Home Upgrade quote form's photos (design/js/hu-quote-form.js). Each photo picked or dropped uploads straight
 * to Cloudinary through a one-time grant from POST /uploads; a finished upload adds a hidden `photos` input (its
 * public id) to its tile, so removing the tile removes it from the request. Shown only when the form has
 * data-photos="on"; a file dropped anywhere else on the page is always refused, so the browser can't open it
 * and lose the form.
 */

export const MAX_PHOTOS = 5
const MAX_BYTES = 10 * 1024 * 1024
const GRANT_TIMEOUT_MS = 15_000
const UPLOAD_TIMEOUT_MS = 120_000 // a 10 MB photo on a slow phone connection
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
const HEIC_NAME = /\.(heic|heif)$/i // some browsers report no type for HEIC: fall back to the extension

export const PHOTO_MESSAGES = {
  tooMany: `You can add up to ${MAX_PHOTOS} photos.`,
  type: 'Only JPG, PNG, WebP or HEIC photos.',
  size: 'Photos must be 10 MB or smaller.',
  uploadFailed: "That photo didn't upload. Try again, or send without it.",
} as const

const PHOTO_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/></svg>'

const isHeic = (file: File) => /heic|heif/i.test(file.type) || HEIC_NAME.test(file.name)

/** Why `file` can't be attached (its type or size), or undefined when it can. */
export function photoProblem(file: File): string | undefined {
  const typeOk = file.type ? TYPES.includes(file.type.toLowerCase()) : HEIC_NAME.test(file.name)
  if (!typeOk) return PHOTO_MESSAGES.type
  if (file.size > MAX_BYTES) return PHOTO_MESSAGES.size
  return undefined
}

/** A signal that aborts after `ms`; older Safari has no AbortSignal.timeout, so fall back to a controller + timer. */
function timeoutSignal(ms: number): AbortSignal {
  if (typeof AbortSignal.timeout === 'function') return AbortSignal.timeout(ms)
  const controller = new AbortController()
  setTimeout(() => controller.abort(), ms)
  return controller.signal
}

type Grant = { uploadUrl: string; fields: Record<string, string>; publicId: string }

/** Uploads `file` and returns its Cloudinary public id. */
async function uploadPhoto(file: File): Promise<string> {
  const grantResponse = await fetch('/uploads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: file.type || 'image/heic', size: file.size }),
    signal: timeoutSignal(GRANT_TIMEOUT_MS),
  })
  if (!grantResponse.ok) throw new Error(`grant ${grantResponse.status}`)
  const grant = (await grantResponse.json()) as Grant
  if (!grant.uploadUrl || !grant.publicId) throw new Error('bad grant')
  const body = new FormData()
  for (const [k, v] of Object.entries(grant.fields ?? {})) body.append(k, v)
  body.append('file', file)
  const upload = await fetch(grant.uploadUrl, { method: 'POST', body, signal: timeoutSignal(UPLOAD_TIMEOUT_MS) })
  if (!upload.ok) throw new Error(`upload ${upload.status}`)
  return grant.publicId
}

type Photo = { file: File; key: string; previewUrl: string; tile: HTMLLIElement }

function photoTile(file: File): { tile: HTMLLIElement; previewUrl: string } {
  const tile = document.createElement('li')
  tile.className = 'tile'
  tile.dataset.state = 'uploading'
  let previewUrl = ''
  if (isHeic(file)) {
    tile.innerHTML = `<span class="tile-icon">${PHOTO_ICON}</span>` // browsers can't preview HEIC
  } else {
    previewUrl = URL.createObjectURL(file)
    const img = document.createElement('img')
    img.src = previewUrl
    img.alt = ''
    tile.append(img)
  }
  const remove = document.createElement('button')
  remove.type = 'button'
  remove.className = 'tile-remove'
  remove.innerHTML = '<span aria-hidden="true">✕</span>'
  tile.append(remove)
  return { tile, previewUrl }
}

export type PhotoAttachments = ReturnType<typeof enhancePhotos>

/** Wires the photo picker inside `form`. `announce` reads a problem to screen readers without moving focus. */
export function enhancePhotos(form: HTMLFormElement, announce: (message: string) => void, signal: AbortSignal) {
  const block = form.querySelector<HTMLElement>('[data-photos]:not(form)')
  const dropZone = document.getElementById('hqPhotos') as HTMLElement
  const picker = document.getElementById('hqPhotoInput') as HTMLInputElement
  const list = document.getElementById('hqPhotoList') as HTMLUListElement
  const error = document.getElementById('hqPhotosErr') as HTMLElement
  const photosOn = form.dataset.photos === 'on'
  const photos: Photo[] = []
  const uploads = new Set<Promise<void>>()

  function showProblem(message: string) {
    error.textContent = message
    block?.classList.toggle('invalid', !!message)
    if (message) announce(message)
  }
  function labelTiles() {
    photos.forEach((p, i) => p.tile.querySelector('.tile-remove')!.setAttribute('aria-label', `Remove photo ${i + 1}, ${p.file.name}`))
  }
  function forget(photo: Photo): number {
    const index = photos.indexOf(photo)
    if (index >= 0) photos.splice(index, 1)
    if (photo.previewUrl) URL.revokeObjectURL(photo.previewUrl)
    photo.tile.remove()
    labelTiles()
    return index
  }
  async function attach(photo: Photo) {
    const publicId = await uploadPhoto(photo.file)
    if (!photos.includes(photo)) return // removed while uploading: never attach it
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = 'photos'
    input.value = publicId
    photo.tile.append(input)
    photo.tile.dataset.state = 'done'
  }
  function startUpload(photo: Photo) {
    const upload: Promise<void> = attach(photo)
      .catch(() => {
        if (!photos.includes(photo)) return // removed meanwhile: nothing to report
        forget(photo)
        showProblem(PHOTO_MESSAGES.uploadFailed)
      })
      .finally(() => uploads.delete(upload))
    uploads.add(upload)
  }
  function addFiles(files: File[]) {
    let firstProblem = ''
    for (const file of files) {
      const key = `${file.name}|${file.size}|${file.lastModified}`
      if (photos.some((p) => p.key === key)) continue // the same photo picked twice: keep one
      if (photos.length >= MAX_PHOTOS) { firstProblem ||= PHOTO_MESSAGES.tooMany; break }
      const problem = photoProblem(file)
      if (problem) { firstProblem ||= problem; continue }
      const { tile, previewUrl } = photoTile(file)
      list.append(tile)
      const photo: Photo = { file, key, previewUrl, tile }
      photos.push(photo)
      startUpload(photo)
    }
    labelTiles()
    showProblem(firstProblem)
  }
  function removeTile(tile: HTMLElement) {
    const photo = photos.find((p) => p.tile === tile)
    if (!photo) return
    const index = forget(photo)
    showProblem('')
    // keep focus in the list: the next tile's ✕, else the previous, else the picker
    const next = photos[index] || photos[index - 1]
    ;(next ? next.tile.querySelector<HTMLElement>('.tile-remove')! : picker).focus()
  }

  function listenForPhotos() {
    picker.setAttribute('aria-describedby', 'hqPhotosErr')
    picker.addEventListener('change', () => { addFiles([...(picker.files ?? [])]); picker.value = '' }, { signal })
    list.addEventListener('click', (e) => {
      const remove = (e.target as HTMLElement).closest('.tile-remove')
      if (remove) removeTile(remove.closest<HTMLElement>('.tile')!)
    }, { signal })
    for (const type of ['dragenter', 'dragover']) dropZone.addEventListener(type, (e) => { e.preventDefault(); dropZone.classList.add('dragover') }, { signal })
    for (const type of ['dragleave', 'dragend']) {
      dropZone.addEventListener(type, (e) => { if (!dropZone.contains((e as DragEvent).relatedTarget as Node | null)) dropZone.classList.remove('dragover') }, { signal })
    }
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault()
      dropZone.classList.remove('dragover')
      if (e.dataTransfer?.files.length) addFiles([...e.dataTransfer.files])
    }, { signal })
  }
  function refuseStrayDrops() {
    const isStray = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files') && !(photosOn && dropZone.contains(e.target as Node))
    window.addEventListener('dragover', (e) => { if (isStray(e)) { e.preventDefault(); e.dataTransfer!.dropEffect = 'none' } }, { signal })
    window.addEventListener('drop', (e) => { if (isStray(e)) e.preventDefault() }, { signal })
  }

  if (block) {
    block.hidden = !photosOn
    if (photosOn) listenForPhotos()
  }
  refuseStrayDrops()

  return {
    hasUploadsInFlight: () => uploads.size > 0,
    /** Settles once every upload still running has finished or failed. */
    async waitForUploads() {
      await Promise.allSettled([...uploads])
    },
    /** Frees the preview images' memory once the request is sent; the tiles stay. */
    releasePreviews() {
      for (const photo of photos) if (photo.previewUrl) { URL.revokeObjectURL(photo.previewUrl); photo.previewUrl = '' }
    },
    /** Back to the server-rendered state: no photos, no message, the block hidden. */
    reset() {
      for (const photo of [...photos]) forget(photo)
      uploads.clear()
      error.textContent = ''
      if (block) { block.hidden = true; block.classList.remove('invalid') }
      picker.removeAttribute('aria-describedby')
    },
  }
}
