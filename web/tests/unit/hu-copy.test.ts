import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { SITES } from '@/sites/config'
import { PROCESS, SERVICES } from '@/sites/services'

/* Home Upgrade copy follows the client's description package (spec 2026-12-09): both markets named together,
   never "California", and the services in a fixed order. */
const SRC = path.resolve(import.meta.dirname, '../../src')
const DESIGN = path.resolve(import.meta.dirname, '../../../design')
const read = (...p: string[]) => fs.readFileSync(path.join(...p), 'utf8')

const SECTIONS = ['Hero', 'Promises', 'Quote', 'Process', 'Approach', 'Services'].map((s) => read(SRC, 'pages-home/homeupgrades/sections', `${s}.tsx`))
const PROTOTYPES = fs.readdirSync(DESIGN).filter((f) => /^homeupgrades-.*\.html$/.test(f)).map((f) => [f, read(DESIGN, f)] as const)
const TEXTS: [string, string][] = [
  // `area.places` names each city on its own on purpose (schema.org), so it is left out here.
  ['SITES.homeupgrades', JSON.stringify({ ...SITES.homeupgrades, area: SITES.homeupgrades.area?.label })],
  ['SERVICES.homeupgrades', JSON.stringify(SERVICES.homeupgrades)],
  ['contact page', read(SRC, 'app/(sites)/[site]/contact/page.tsx').match(/homeupgrades: ".*"/)?.[0] ?? ''],
  ['seed', read(SRC, 'seed/seed.ts')],
  ...SECTIONS.map((s, i) => [`section ${i}`, s] as [string, string]),
  ...PROTOTYPES.map(([f, s]) => [f, s] as [string, string]),
]

describe('Home Upgrade copy', () => {
  it.each(TEXTS)('%s never says California', (_, text) => {
    expect(text).not.toMatch(/California/)
  })

  it.each(TEXTS)('%s names Chula Vista only together with San Diego', (_, text) => {
    // Collapse whitespace first: prototypes wrap lines.
    const flat = text.replace(/\s+/g, ' ')
    // Fine when San Diego comes earlier in the same sentence (the client's About text: "a San Diego home
    // improvement company serving … owners in Chula Vista").
    const sentence = (i: number) => flat.slice(Math.max(flat.lastIndexOf('. ', i), flat.lastIndexOf('>', i), flat.lastIndexOf("'", i), 0), i)
    const lone = [...flat.matchAll(/Chula Vista/g)].filter((m) => !sentence(m.index).includes('San Diego'))
    expect(lone.map((m) => flat.slice(Math.max(0, m.index - 40), m.index + 11))).toEqual([])
  })

  it('lists services in the fixed order: accent walls, TV units, outdoor builds, handyman', () => {
    const order = (list: readonly string[], keys: RegExp[]) => keys.map((k) => list.findIndex((x) => k.test(x)))
    const keys = [/accent/i, /TV/, /outdoor|deck/i, /handyman/i]
    for (const list of [SITES.homeupgrades.knowsAbout, SITES.homeupgrades.offers.flatMap((o) => o.split(' and '))]) {
      const idx = order(list, keys).filter((i) => i >= 0)
      expect(idx).toEqual([...idx].sort((a, b) => a - b))
    }
    expect(SITES.homeupgrades.seoTitle).toMatch(/^Accent Walls, TV Units, Outdoor Builds & Handyman/)
  })

  it('the hero lead and the build step say what the client promises', () => {
    expect(SECTIONS[0]).toContain('Accent walls, custom TV units, outdoor builds and handyman services for homes and businesses in San Diego and Chula Vista.')
    expect(SECTIONS[0]).toContain('We plan, protect your space, and finish on schedule.')
    const build = 'The Genix crew does the work, protects your floors and furniture, keeps the jobsite clean and keeps you updated as it goes.'
    expect(SECTIONS[3]).toContain(build)
    expect(PROCESS.steps.find((s) => s.title === 'The build')?.body).toBe(build)
  })
})
