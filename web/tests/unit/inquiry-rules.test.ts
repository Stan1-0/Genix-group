import { describe, expect, it } from 'vitest'
import { isEmail, isPhone, isZip } from '@/inquiries/rules'

describe('isZip', () => {
  it('accepts exactly five digits', () => {
    expect(isZip('92101')).toBe(true)
  })

  it('rejects four or six digits, letters and ZIP+4', () => {
    expect(['9210', '921010', '9210a', '92101-1234'].map(isZip)).toEqual([false, false, false, false])
  })
})

describe('isEmail', () => {
  it('accepts a plain address', () => {
    expect(isEmail('name@company.com')).toBe(true)
  })

  it('rejects an address without @, without a dot in the domain, or with spaces', () => {
    expect(['name.company.com', 'name@company', 'na me@company.com'].map(isEmail)).toEqual([false, false, false])
  })

  it('accepts 254 characters and rejects 255', () => {
    const domain = '@company.com'
    const longest = 'a'.repeat(254 - domain.length) + domain

    expect(isEmail(longest)).toBe(true)
    expect(isEmail('a' + longest)).toBe(false)
  })
})

describe('isPhone', () => {
  it('accepts ten digits in any formatting', () => {
    expect(['6195550100', '(619) 555-0100', '+1 619.555.0100'].map(isPhone)).toEqual([true, true, true])
  })

  it('rejects a number without its area code', () => {
    expect(isPhone('555-0100')).toBe(false)
  })

  it('accepts 40 characters and rejects 41', () => {
    const longest = '(619) 555-0100'.padEnd(40, ' ')

    expect(isPhone(longest)).toBe(true)
    expect(isPhone(longest + ' ')).toBe(false)
  })
})
