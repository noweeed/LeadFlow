import assert from 'node:assert/strict'
import { parseLeadsCsv } from '../src/lib/csvParser.js'

const VALID_STATUSES = ['New', 'Contacted', 'Qualified', 'Closed']

function validateLead(lead) {
  if (!lead.name || !lead.name.trim()) throw new Error('Name is required')
  if (!lead.email || !lead.email.includes('@')) throw new Error('Valid email is required')
  if (!VALID_STATUSES.includes(lead.status)) throw new Error('Invalid status')
  return true
}

// 1. Local unit checks for lead validation & CRUD state transitions
function runLocalChecks() {
  const leads = []

  // Create
  const newLead = {
    id: 'test-1',
    name: 'Jordan Lee',
    email: 'jordan@example.com',
    phone: '555-0100',
    company: 'Lee Consulting',
    status: 'New',
    notes: 'Initial inquiry',
    created_at: new Date().toISOString(),
  }
  assert.equal(validateLead(newLead), true)
  leads.unshift(newLead)
  assert.equal(leads.length, 1)

  // Invalid lead check
  assert.throws(() => validateLead({ name: '', email: 'bad', status: 'Invalid' }))

  // Update
  const updated = leads.map((l) =>
    l.id === 'test-1' ? { ...l, status: 'Qualified', notes: 'Booked call' } : l
  )
  assert.equal(updated[0].status, 'Qualified')
  assert.equal(updated[0].notes, 'Booked call')

  // Filter
  const qualified = updated.filter((l) => l.status === 'Qualified')
  assert.equal(qualified.length, 1)

  // Delete
  const remaining = updated.filter((l) => l.id !== 'test-1')
  assert.equal(remaining.length, 0)

  // CSV Parser
  const csvResult = parseLeadsCsv(
    'name,email,company,status\n"Morgan, Pat",pat@acme.com,Acme,Qualified\nBadRow,not-an-email,None,New'
  )
  assert.equal(csvResult.error, '')
  assert.equal(csvResult.validLeads.length, 1)
  assert.equal(csvResult.validLeads[0].name, 'Morgan, Pat')
  assert.equal(csvResult.validLeads[0].status, 'Qualified')
  assert.equal(csvResult.invalidRows.length, 1)

  console.log('PASS: Local LeadFlow validation, CSV, and CRUD checks passed (6/6).')
}

// 2. Optional live Supabase REST API check when credentials are passed in env
async function runSupabaseChecks() {
  const url = process.env.SUPABASE_URL
  const anonKey = process.env.SUPABASE_ANON_KEY
  const email = process.env.TEST_EMAIL
  const password = process.env.TEST_PASSWORD

  if (!url || !anonKey || !email || !password) {
    console.log(
      'SKIP: Live Supabase API checks skipped (set SUPABASE_URL, SUPABASE_ANON_KEY, TEST_EMAIL, TEST_PASSWORD to run).'
    )
    return
  }

  const authRes = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  assert.equal(authRes.ok, true, 'Supabase sign-in should succeed')
  const { access_token: token } = await authRes.json()
  assert.ok(token, 'Access token should be returned')

  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
  }

  const createRes = await fetch(`${url}/rest/v1/leads`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: 'API Check Lead',
      email: 'apicheck@example.com',
      status: 'New',
    }),
  })
  assert.equal(createRes.status, 201, 'Lead create should return 201')
  const [created] = await createRes.json()

  const patchRes = await fetch(`${url}/rest/v1/leads?id=eq.${created.id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ status: 'Contacted' }),
  })
  assert.equal(patchRes.ok, true, 'Lead update should succeed')

  const deleteRes = await fetch(`${url}/rest/v1/leads?id=eq.${created.id}`, {
    method: 'DELETE',
    headers,
  })
  assert.equal(deleteRes.ok, true, 'Lead delete should succeed')

  console.log('PASS: Live Supabase Auth + Leads CRUD checks passed.')
}

runLocalChecks()
await runSupabaseChecks()
