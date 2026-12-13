import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HU_ABOUT_HEADINGS, HU_ABOUT_NARRATIVE, HomeUpgradesAbout } from '@/pages-home/homeupgrades/About'
import { toSiteData } from '@/sites/data-shape'
import { sitemapXml } from '@/sites/seo'

const html = (doc: Parameters<typeof toSiteData>[1] = null) =>
  renderToStaticMarkup(createElement(HomeUpgradesAbout, { data: toSiteData('homeupgrades', doc) }))
const text = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ')

describe('HomeUpgradesAbout', () => {
  it('has one main, one h1 and the two h2s in order', () => {
    const out = html()
    expect(out.match(/<main[ >]/g)).toHaveLength(1)
    expect(out).toContain('id="main"')
    expect(out.match(/<h1[ >]/g)).toHaveLength(1)
    expect([...out.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => m[1])).toEqual([...HU_ABOUT_HEADINGS])
  })

  it("tells the client's story verbatim, in order, with a short first paragraph", () => {
    const flat = text(html())
    let at = -1
    for (const p of HU_ABOUT_NARRATIVE) {
      const i = flat.indexOf(p)
      expect(i, p.slice(0, 40)).toBeGreaterThan(at)
      at = i
    }
    expect(HU_ABOUT_NARRATIVE).toHaveLength(4)
    expect(HU_ABOUT_NARRATIVE[0].split(/\s+/).length).toBeLessThan(60)
    expect(HU_ABOUT_NARRATIVE[0]).toMatch(/^Genix Home Upgrade is a San Diego home improvement company/)
  })

  it('links the four services in the fixed order', () => {
    const links = [...html().matchAll(/<ul class="about-svc">(.*?)<\/ul>/g)][0][1]
    expect([...links.matchAll(/href="([^"]+)"/g)].map((m) => m[1])).toEqual(['/services/accent-walls', '/services/accent-walls', '/services/outdoor', '/services/handyman'])
    const labels = [...links.matchAll(/<a [^>]*>(.*?)<\/a>/g)].map((m) => text(m[1]).replace('→', '').trim())
    expect(labels).toEqual(['Accent walls', 'Custom TV units', 'Outdoor builds', 'Handyman services'])
  })

  it('closes with the client call to action and says residential and commercial once', () => {
    const out = html()
    expect(out).toMatch(/<a class="btn btn-dark about-cta" href="\/contact">Contact us to plan your upgrade\.<\/a>/)
    expect(text(out).match(/Residential and commercial/gi)).toHaveLength(1)
  })

  it('shows where we work from the registry, even with a stale CMS area', () => {
    expect(text(html({ areaServed: 'California' }))).toContain('San Diego and Chula Vista')
    expect(html({ areaServed: 'California' })).not.toContain('California')
  })

  it('marks a missing phone and links a real one; falls back to the group email', () => {
    expect(html()).toContain('<span class="ph">(000) 000-0000</span>')
    const withPhone = html({ phone: '(619) 555-0100', email: 'hu@example.com' })
    expect(withPhone).toContain('href="tel:6195550100"')
    expect(withPhone).toContain('href="mailto:hu@example.com"')
    expect(html()).toContain('href="mailto:hello@thegenixgroup.com"')
    expect(html()).toMatch(/<a href="https?:\/\/[^"]+">The Genix Group<\/a>/)
  })

  it('makes no claims the client did not', () => {
    expect(text(html())).not.toMatch(/licensed|insured|years|since \d{4}|guarantee/i)
  })

  it('sends the pinned quote bar to /contact', () => {
    expect(html()).toMatch(/<main[^>]*data-quote-href="\/contact"/)
  })
})

describe('Home Upgrade sitemap', () => {
  it('lists /about on Home Upgrade and the hub, not on Logistics', () => {
    expect(sitemapXml('homeupgrades', 'thegenixgroup.com')).toContain('https://homeupgrades.thegenixgroup.com/about<')
    expect(sitemapXml('hub', 'thegenixgroup.com')).toContain('https://thegenixgroup.com/about<')
    expect(sitemapXml('logistics', 'thegenixgroup.com')).not.toContain('/about')
  })
})
