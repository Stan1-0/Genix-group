// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

// jsdom has neither matchMedia (GSAP's ScrollTrigger calls it as it loads) nor ResizeObserver (Lenis watches the page
// size with it): stub both before the imports below run.
vi.hoisted(() => {
  window.matchMedia = (query: string) =>
    ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) as unknown as MediaQueryList
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
})
import {
  isSmoothScrolling,
  pauseSmoothScroll,
  resumeSmoothScroll,
  scrollToElement,
  smoothScrollOptions,
  startSmoothScroll,
} from '@/components/motion/smooth-scroll'

const anyOffset = -76
let stop: (() => void) | undefined

afterEach(() => {
  stop?.()
  stop = undefined
})

describe('smoothScrollOptions', () => {
  it('smooths the wheel only, leaving touch scrolling native', () => {
    const result = smoothScrollOptions(anyOffset)

    expect(result.syncTouch).toBe(false)
    expect(result.anchors.offset).toBe(anyOffset)
  })
})

describe('smooth scrolling', () => {
  it('is off until a page starts it', () => {
    expect(isSmoothScrolling()).toBe(false)
  })

  it('is on once started and off again once stopped', () => {
    stop = startSmoothScroll(anyOffset)
    expect(isSmoothScrolling()).toBe(true)
    expect(document.documentElement.classList.contains('lenis')).toBe(true)

    stop()
    stop = undefined

    expect(isSmoothScrolling()).toBe(false)
    expect(document.documentElement.classList.contains('lenis')).toBe(false)
  })

  it('marks the page stopped while paused, and not once resumed', () => {
    stop = startSmoothScroll(anyOffset)

    pauseSmoothScroll()
    const pausedClass = document.documentElement.classList.contains('lenis-stopped')
    resumeSmoothScroll()

    expect(pausedClass).toBe(true)
    expect(document.documentElement.classList.contains('lenis-stopped')).toBe(false)
  })

  it('pausing and resuming without it do nothing', () => {
    expect(() => { pauseSmoothScroll(); resumeSmoothScroll() }).not.toThrow()
  })
})

describe('scrollToElement', () => {
  it('falls back to the browser jump without smooth scrolling', () => {
    const el = document.createElement('div')
    el.scrollIntoView = vi.fn()

    scrollToElement(el, anyOffset)

    expect(el.scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
  })

  it('leaves the scrolling to Lenis when smooth scrolling is on', () => {
    stop = startSmoothScroll(anyOffset)
    const el = document.createElement('div')
    el.scrollIntoView = vi.fn()

    scrollToElement(el, anyOffset)

    expect(el.scrollIntoView).not.toHaveBeenCalled()
  })
})
