import { areaLabel } from '@/sites/area'
import { siteOrigin } from '@/sites/config'
import type { SiteData } from '@/sites/data-shape'
import { telHref } from './sections/phone'

/** The two <h2>s, in page order; the page and its tests share this list. */
export const HU_ABOUT_HEADINGS = ['What we do', 'Where we work'] as const

/** The client's About narrative, verbatim (description package; spec 2026-12-09), with the brand in the singular.
    The first paragraph stays under 60 words for mobile. Change the wording only with the client. */
export const HU_ABOUT_NARRATIVE = [
  'Genix Home Upgrade is a San Diego home improvement company serving homeowners, landlords, and business owners in Chula Vista and across the county.',
  'We design and build accent walls in stone, marble, and slatted wood; custom TV units with hidden wiring and integrated lighting; outdoor structures that extend your living space; and the handyman work that keeps a property running.',
  "Every project begins with a site visit and a clear plan, so you know the scope, cost, and timeline upfront. We protect floors and furniture, keep the jobsite clean, and treat your home or storefront with the care we would want in our own. We work in occupied homes and open storefronts, so scheduling and cleanup matter as much as the finish.",
  'Whether you need one statement wall or a long punch list handled, we show up, communicate clearly, and finish what we start.',
] as const

export const HU_ABOUT_DESCRIPTION =
  'Genix Home Upgrade designs and builds accent walls, custom TV units, outdoor structures and handyman repairs for homes and businesses in San Diego and Chula Vista.'

/* Fixed service order (client rule). Accent walls and TV units share one service page, as in the footer. */
const SERVICES = [
  ['Accent walls', '/services/accent-walls'],
  ['Custom TV units', '/services/accent-walls'],
  ['Outdoor builds', '/services/outdoor'],
  ['Handyman services', '/services/handyman'],
] as const

/* About page (design/homeupgrades-about.html). No motion: no MotionRoot, no data-reveal/data-split.
   `data-quote-href` sends the phone's pinned quote bar to /contact, as on /services. */
export function HomeUpgradesAbout({ data }: { data: SiteData }) {
  const email = data.email ?? 'hello@thegenixgroup.com'
  const [lead, ...rest] = HU_ABOUT_NARRATIVE
  return (
    <main id="main" data-quote-href="/contact">
      <section className="about-hero">
        <div className="wrap">
          <p className="label">About</p>
          <h1 className="h-display">
            From blueprint to <span className="gold">beautiful.</span>
          </h1>
          <div className="about-story">
            <p className="lead">{lead}</p>
            {rest.map((p) => (
              <p className="body" key={p.slice(0, 24)}>
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="about-services" aria-labelledby="aboutServicesTitle">
        <div className="wrap">
          <h2 className="h-section" id="aboutServicesTitle">{HU_ABOUT_HEADINGS[0]}</h2>
          <ul className="about-svc">
            {SERVICES.map(([label, href]) => (
              <li key={label}>
                <a href={href}>
                  {label} <span aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="about-where" aria-labelledby="aboutWhereTitle">
        <div className="wrap">
          <div className="about-where-copy">
            <h2 className="h-section" id="aboutWhereTitle">{HU_ABOUT_HEADINGS[1]}</h2>
            <p className="body">Homes and businesses in San Diego and Chula Vista.</p>
            <p className="about-close">
              <a className="btn btn-dark about-cta" href="/contact">Contact us to plan your upgrade.</a>
            </p>
          </div>
          <div className="contact-card">
            <dl>
              <div>
                <dt>Area</dt>
                <dd>{areaLabel('homeupgrades', data)}</dd>
              </div>
              <div>
                <dt>For</dt>
                <dd>Residential and commercial</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{data.phone ? <a href={telHref(data.phone)}>{data.phone}</a> : <span className="ph">(000) 000-0000</span>}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${email}`}>{email}</a>
                </dd>
              </div>
              <div>
                <dt>Part of</dt>
                <dd>
                  <a href={siteOrigin('hub')}>The Genix Group</a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </main>
  )
}
