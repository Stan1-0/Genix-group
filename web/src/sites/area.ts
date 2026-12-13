import { SITES, type SiteKey } from './config'
import type { SiteData } from './data-shape'

/* Where a site works. A site with `area` in the registry (Home Upgrade: San Diego and Chula Vista) always uses it,
   so copy and structured data can't drift from a stale CMS value; other sites use the CMS areaServed. */

/** The area in words, for copy ("Serving …"); null when neither the registry nor the CMS sets one. */
export function areaLabel(site: SiteKey, data: SiteData): string | null {
  return SITES[site].area?.label ?? data.areaServed?.name ?? null
}

/** The schema.org areaServed property to spread into a node: `{}` when no area is set. */
export function areaServedLd(site: SiteKey, data: SiteData): { areaServed?: unknown } {
  const places = SITES[site].area?.places
  if (places) return { areaServed: places.map((p) => ({ '@type': p.type, name: p.name })) }
  return data.areaServed ? { areaServed: { '@type': data.areaServed.type, name: data.areaServed.name } } : {}
}
