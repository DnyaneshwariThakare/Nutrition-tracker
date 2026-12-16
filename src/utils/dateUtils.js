/**
 * Returns today's local date as YYYY-MM-DD (avoids UTC timezone shift).
 * @param {Date} [date]
 * @returns {string}
 */
export function toLocalDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parses a YYYY-MM-DD date key into a local Date object at midnight.
 * @param {string} dateKey
 * @returns {Date}
 */
export function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/**
 * Returns an array of N date keys ending on endDateKey (oldest to newest).
 * @param {number} days
 * @param {string} [endDateKey]
 * @returns {string[]}
 */
export function getLastNDaysKeys(days, endDateKey = toLocalDateKey()) {
  const end = parseDateKey(endDateKey)
  const keys = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end)
    d.setDate(end.getDate() - i)
    keys.push(toLocalDateKey(d))
  }
  return keys
}

/**
 * Formats YYYY-MM-DD into a human-friendly label like "Wed, 16 Dec".
 * @param {string} dateKey
 * @returns {string}
 */
export function formatReadableDate(dateKey) {
  const d = parseDateKey(dateKey)
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

export function formatShortDay(dateKey) {
  const d = parseDateKey(dateKey)
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric'
  })
}
