/**
 * jsdom lacks two browser APIs the motion code needs as soon as it loads: matchMedia (GSAP's ScrollTrigger) and
 * ResizeObserver (Lenis). Import this first in a jsdom test, before anything from components/motion.
 */
window.matchMedia = (query: string) =>
  ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) as unknown as MediaQueryList
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
