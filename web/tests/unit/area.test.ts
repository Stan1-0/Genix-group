import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { DivisionFooter } from '@/components/site/division/DivisionFooter'
import { areaLabel, areaServedLd } from '@/sites/area'
import { toSiteData } from '@/sites/data-shape'

const HU_PLACES = [
  { '@type': 'City', name: 'San Diego' },
  { '@type': 'City', name: 'Chula Vista' },
]

describe('areaLabel', () => {
  it('uses the registry area for Home Upgrade, over a stale CMS value', () => {
    expect(areaLabel('homeupgrades', toSiteData('homeupgrades', null))).toBe('San Diego and Chula Vista')
    expect(areaLabel('homeupgrades', toSiteData('homeupgrades', { areaServed: 'California' }))).toBe('San Diego and Chula Vista')
  })
  it('uses the CMS value for a site with no registry area', () => {
    expect(areaLabel('logistics', toSiteData('logistics', { areaServed: 'United States' }))).toBe('United States')
    expect(areaLabel('logistics', toSiteData('logistics', null))).toBeNull()
  })
})

describe('areaServedLd', () => {
  it('lists both Home Upgrade cities, whatever the CMS says', () => {
    expect(areaServedLd('homeupgrades', toSiteData('homeupgrades', { areaServed: 'California', areaServedType: 'State' }))).toEqual({ areaServed: HU_PLACES })
  })
  it('keeps the CMS place for Logistics, and nothing when unset', () => {
    expect(areaServedLd('logistics', toSiteData('logistics', { areaServed: 'United States', areaServedType: 'Country' }))).toEqual({
      areaServed: { '@type': 'Country', name: 'United States' },
    })
    expect(areaServedLd('logistics', toSiteData('logistics', null))).toEqual({})
  })
})

describe('DivisionFooter area line', () => {
  const html = (site: 'logistics' | 'homeupgrades', doc: Parameters<typeof toSiteData>[1]) =>
    renderToStaticMarkup(createElement(DivisionFooter, { site, data: toSiteData(site, doc) }))
  it('says where Home Upgrade works, even with a stale CMS value', () => {
    expect(html('homeupgrades', { areaServed: 'California' })).toContain('Serving San Diego and Chula Vista')
    expect(html('homeupgrades', { areaServed: 'California' })).not.toContain('California')
  })
})
