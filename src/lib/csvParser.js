import { LEAD_STATUSES } from './constants.js'

// Parse a single CSV line, supporting quoted values with commas
function parseCsvLine(line) {
  const values = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  values.push(current.trim())
  return values
}

export function parseLeadsCsv(text) {
  const lines = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.trim() !== '')

  if (lines.length < 2) {
    return { validLeads: [], invalidRows: [], error: 'CSV must include a header row and at least one data row.' }
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase())
  const nameIdx = headers.indexOf('name')
  const emailIdx = headers.indexOf('email')

  if (nameIdx === -1 || emailIdx === -1) {
    return {
      validLeads: [],
      invalidRows: [],
      error: 'CSV header must include at least "name" and "email" columns.',
    }
  }

  const phoneIdx = headers.indexOf('phone')
  const companyIdx = headers.indexOf('company')
  const statusIdx = headers.indexOf('status')
  const notesIdx = headers.indexOf('notes')

  const validLeads = []
  const invalidRows = []

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i])
    const name = (cols[nameIdx] || '').trim()
    const email = (cols[emailIdx] || '').trim()
    const rawStatus = statusIdx !== -1 ? (cols[statusIdx] || '').trim() : 'New'
    const matchedStatus =
      LEAD_STATUSES.find((s) => s.toLowerCase() === rawStatus.toLowerCase()) || 'New'

    if (!name || !email || !email.includes('@')) {
      invalidRows.push({ rowNumber: i + 1, name, email, reason: 'Missing valid name or email' })
      continue
    }

    validLeads.push({
      name,
      email,
      phone: phoneIdx !== -1 ? (cols[phoneIdx] || '').trim() : '',
      company: companyIdx !== -1 ? (cols[companyIdx] || '').trim() : '',
      status: matchedStatus,
      notes: notesIdx !== -1 ? (cols[notesIdx] || '').trim() : '',
    })
  }

  return { validLeads, invalidRows, error: '' }
}
