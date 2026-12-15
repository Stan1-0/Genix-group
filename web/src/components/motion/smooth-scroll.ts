'use client'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'

/**
 * The page's smooth wheel scrolling (Lenis). A page's motion component (MotionRoot or HubMotion) starts it,
 * unless the user prefers reduced motion; anything else on the page scrolls or pauses it through the
 * functions below, which fall back to native scrolling when it is off.
 */
let lenis: Lenis | undefined

/** lerp 0.18, not the 0.1 default: smoothing the wheel costs latency on the one thing the user drives directly,
    and the default reads as the page lagging the finger. Touch stays native. */
export const smoothScrollOptions = (anchorOffset: number) => ({ lerp: 0.18, syncTouch: false, anchors: { offset: anchorOffset } })

/** Starts smooth scrolling, driving ScrollTrigger from it. `anchorOffset` keeps in-page links clear of the
    sticky header. Returns the function that stops it. */
export function startSmoothScroll(anchorOffset: number): () => void {
  const instance = new Lenis(smoothScrollOptions(anchorOffset))
  instance.on('scroll', ScrollTrigger.update)
  const tick = (seconds: number) => instance.raf(seconds * 1000)
  gsap.ticker.add(tick) // GSAP's default lag smoothing stays: a heavy frame must not fast-forward tweens
  lenis = instance
  return () => {
    gsap.ticker.remove(tick)
    instance.destroy()
    if (lenis === instance) lenis = undefined
  }
}

export const isSmoothScrolling = () => lenis !== undefined

/** Scrolls `el` to the top of the viewport, `offset` pixels further (negative: stop short of it).
    Without smooth scrolling the browser jumps there and the offset is not applied. */
export function scrollToElement(el: HTMLElement, offset: number) {
  if (lenis) lenis.scrollTo(el, { offset })
  else el.scrollIntoView({ block: 'start' })
}

/** Holds the page still, e.g. under a modal dialog. */
export const pauseSmoothScroll = () => lenis?.stop()
export const resumeSmoothScroll = () => lenis?.start()
