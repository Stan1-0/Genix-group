import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HU_ABOUT_DESCRIPTION, HomeUpgradesAbout } from '@/pages-home/homeupgrades/About'
import { HubAbout } from '@/pages-home/hub/About'
import { isSiteKey } from '@/sites/config'
import { getSiteData } from '@/sites/data'
import { pageMetadata } from '@/sites/seo'

type Props = { params: Promise<{ site: string }> }

export const revalidate = 3600

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site } = await params
  if (site === 'homeupgrades') return pageMetadata('homeupgrades', '/about', { title: 'About', description: HU_ABOUT_DESCRIPTION })
  if (site !== 'hub') return {}
  return pageMetadata('hub', '/about', {
    title: 'About',
    description: 'The Genix Group runs Genix Logistics, Genix Home Upgrade and Genix Multimedia from San Diego, serving customers across the USA.',
  })
}

// The group's About page lives on the hub, Home Upgrade has its own; Logistics and Multimedia 404 until they do.
export default async function AboutPage({ params }: Props) {
  const { site } = await params
  if (!isSiteKey(site)) notFound()
  if (site === 'homeupgrades') return <HomeUpgradesAbout data={await getSiteData('homeupgrades')} />
  if (site !== 'hub') notFound()
  return <HubAbout data={await getSiteData('hub')} />
}
