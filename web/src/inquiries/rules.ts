/** Contact rules shared by the form scripts (client) and the form parsers (server). Callers pass trimmed values. */

const ZIP = /^\d{5}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** The longest address SMTP accepts (RFC 5321). */
const EMAIL_MAX_LENGTH = 254
const PHONE_MAX_LENGTH = 40
/** A US number with its area code. */
const PHONE_MIN_DIGITS = 10

export const isZip = (value: string) => ZIP.test(value)

export const isEmail = (value: string) => value.length <= EMAIL_MAX_LENGTH && EMAIL.test(value)

/** Any formatting is allowed, as long as it holds at least an area code and number. */
export const isPhone = (value: string) => value.length <= PHONE_MAX_LENGTH && value.replace(/\D/g, '').length >= PHONE_MIN_DIGITS
