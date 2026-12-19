const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export const ADULT_AGE = 19

export const parseBirthDate = (value: unknown) => {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return null

  const [year, month, day] = value.split("-").map(Number) as [
    number,
    number,
    number,
  ]
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return value
}

export const seoulToday = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)

export const calculateInternationalAge = (
  birthDate: string,
  today = seoulToday(),
) => {
  const [year, month, day] = today.split("-").map(Number) as [
    number,
    number,
    number,
  ]
  const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number) as [
    number,
    number,
    number,
  ]
  let age = year - birthYear
  if (month < birthMonth || (month === birthMonth && day < birthDay)) {
    age -= 1
  }
  return age
}
