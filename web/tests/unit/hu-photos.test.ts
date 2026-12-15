import { describe, expect, it } from 'vitest'
import { PHOTO_MESSAGES, photoProblem } from '@/components/motion/hu-photos'

const MB = 1024 * 1024
const photo = (name: string, type: string, size = 1 * MB) => new File([new Uint8Array(size)], name, { type })

describe('photoProblem', () => {
  it('accepts JPG, PNG, WebP and HEIC photos', () => {
    const files = [photo('a.jpg', 'image/jpeg'), photo('a.png', 'image/png'), photo('a.webp', 'image/webp'), photo('a.heic', 'image/heic')]

    expect(files.map(photoProblem)).toEqual([undefined, undefined, undefined, undefined])
  })

  it('accepts a HEIC file the browser reports without a type, by its extension', () => {
    expect(photoProblem(photo('IMG_0001.HEIC', ''))).toBeUndefined()
  })

  it('refuses other types, and untyped files with other extensions', () => {
    expect(photoProblem(photo('plan.pdf', 'application/pdf'))).toBe(PHOTO_MESSAGES.type)
    expect(photoProblem(photo('photo.jpg', ''))).toBe(PHOTO_MESSAGES.type)
  })

  it('accepts exactly 10 MB and refuses a byte more', () => {
    expect(photoProblem(photo('a.jpg', 'image/jpeg', 10 * MB))).toBeUndefined()
    expect(photoProblem(photo('a.jpg', 'image/jpeg', 10 * MB + 1))).toBe(PHOTO_MESSAGES.size)
  })
})
