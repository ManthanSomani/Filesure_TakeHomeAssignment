// This story is specific to the reviewed filing set in AUDIT.md.
const unitScale = new Map([['rupees', 1], ['lakhs', 100000], ['crores', 10000000]])

function asRupees(value, unit) {
  const amount = value * unitScale.get(unit)
  const rounded = Math.round(amount)
  if (!Number.isFinite(value) || !Number.isSafeInteger(rounded) || Math.abs(amount - rounded) > 1e-6)
    throw Error('Check the amount and unit. This story uses whole rupees.')
  return rounded
}

function isoDate(input) {
  const date = String(input).replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, '$3-$2-$1')
  const parsed = new Date(date + 'T00:00:00Z')
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || isNaN(parsed) || parsed.toISOString().slice(0, 10) !== date)
    throw Error('Check the filing date. Use YYYY-MM-DD or DD/MM/YYYY.')
  return date
}

function fiscalStart(fy, date) {
  if (fy === null) return Number(date.slice(0, 4)) - (Number(date.slice(5, 7)) < 4 ? 1 : 0)
  const start = Number(String(fy).slice(0, 4))
  if (!/^\d{4}-\d\d$/.test(fy) || (start + 1) % 100 !== Number(fy.slice(-2)))
    throw Error('Check the financial year. Use a range such as 2021-22.')
  return start
}

function prepare(rows) {
  const byId = new Map()
  const all = rows.map((raw, i) => {
    const date = isoDate(raw.filed)
    const year = fiscalStart(raw.financial_year, date)
    const signature = JSON.stringify({...raw, filed: date}, Object.keys(raw).sort())
    if (byId.has(raw.id) && byId.get(raw.id) !== signature)
      throw Error('The same filing ID has conflicting details. Check row ' + (i + 1) + '.')
    const duplicate = byId.has(raw.id)
    byId.set(raw.id, signature)
    return {raw, date, year, duplicate, row: i + 1}
  })
  const years = []
  const starts = all.map(r => r.year)
  for (let year = Math.min(...starts); year <= Math.max(...starts); year++) {
    const records = all.filter(r => r.year === year).sort((a,b) => a.date.localeCompare(b.date))
    const accounts = records.filter(r => !r.duplicate && r.raw.form === 'Accounts')
    const selected = accounts.at(-1)
    if (accounts.length > 1 && (selected.raw.note !== 'Revised' || accounts.at(-2).date >= selected.date))
      throw Error('Multiple accounts for one year need review.')
    const result = {year, records, selected, revenue: null, profit: null, change: null}
    if (selected) {
      const {revenue, profit, unit} = selected.raw
      result.revenue = asRupees(revenue, unit)
      result.profit = asRupees(profit, unit)
      const prior = years.at(-1)
      if (prior?.selected) result.change = {
        revenue: result.revenue - prior.revenue,
        profit: result.profit - prior.profit
      }
    }
    years.push(result)
  }
  return years
}

function readStory(text, reviewed) {
  if (!text.trim()) throw Error('The file is empty. Restore the supplied filings.json and try again.')
  if (text.length > 250000) throw Error('This file exceeds 250,000 characters. Check that you selected the original 19-row file. Nothing was truncated.')
  let data
  try { data = JSON.parse(text) }
  catch { throw Error('This file is not valid JSON. Check the brackets, quotes and commas in filings.json.') }
  if (!Array.isArray(data?.filings)) throw Error('Expected an object with a filings array. Check the structure of filings.json.')
  if (!data.filings.length) throw Error('There are no filings to show. Add the original records and try again.')
  if (data.filings.length > 500) throw Error('There are ' + data.filings.length + ' rows. This story covers 19. Check the file before continuing. No rows were cut off.')
  if (typeof data.company !== 'string' || !data.company.trim()) throw Error('A company name is missing. Check the company field.')
  if (data.company.length > 160) throw Error('The company name exceeds 160 characters. Check the source file before using this story.')
  data.filings.forEach((r, i) => {
    if (!r || typeof r.id !== 'string' || typeof r.form !== 'string') throw Error('Check row ' + (i + 1) + ' for a missing ID or form.')
    isoDate(r.filed)
    fiscalStart(r.financial_year, isoDate(r.filed))
    if (r.form === 'Accounts') {
      asRupees(r.revenue, r.unit)
      asRupees(r.profit, r.unit)
    }
  })
  // An edited number, label, key, or even reordering requires rechecking the row references.
  if (text.trim().replace(/\r\n/g, '\n') !== reviewed.trim().replace(/\r\n/g, '\n'))
    throw Error('This file differs from the reviewed copy. Check the original JSON or review the changes before reusing this story.')
  return {company: data.company, years: prepare(data.filings)}
}

if (typeof module !== 'undefined') module.exports = {asRupees, isoDate, fiscalStart, prepare, readStory}
