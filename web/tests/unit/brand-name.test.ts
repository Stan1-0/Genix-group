import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { SITES } from '@/sites/config'

/* The division is "Genix Home Upgrade" (owner, 2026-12-09; spec 2026-12-09-homeupgrades-description-package-design.md).
   Identifiers and URLs (`homeupgrades`, `HomeUpgradesHome`, `genix-home-upgrades-logo.svg`) are not the brand and
   have no space, so the pattern below never matches them. Lower-case "home upgrades" (the kind of work) is allowed. */
// Built from parts so this file doesn't match itself.
const PLURAL = new RegExp(['Home', 'Upgrades'].join(' '))
const ROOTS = ['../../src', '../../public', '../../../design'].map((r) => path.resolve(import.meta.dirname, r))
const EXT = new Set(['.ts', '.tsx', '.css', '.scss', '.html', '.js', '.py', '.md', '.json', '.svg', '.webmanifest'])
const SKIP = new Set(['node_modules', 'migrations', 'source'])
const GENERATED = new Set(['payload-types.ts', 'importMap.js'])

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (!SKIP.has(e.name)) walk(p, out)
    } else if (EXT.has(path.extname(e.name)) && !GENERATED.has(e.name)) out.push(p)
  }
  return out
}

describe('brand name', () => {
  it('the registry names the division Genix Home Upgrade', () => {
    expect(SITES.homeupgrades.name).toBe('Genix Home Upgrade')
    expect(SITES.homeupgrades.shortName).toBe('Home Upgrade')
  })

  it('no source, public or prototype file uses the plural brand name', () => {
    const hits = ROOTS.flatMap((r) => walk(r))
      .flatMap((f) =>
        fs
          .readFileSync(f, 'utf8')
          .split('\n')
          .map((line, i) => (PLURAL.test(line) ? `${path.relative(process.cwd(), f)}:${i + 1}` : null))
          .filter((h): h is string => h !== null),
      )
    expect(hits).toEqual([])
  })
})
