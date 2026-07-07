import { LEAD_STATUSES } from '../lib/constants'
import StatusBadge from './StatusBadge'

const BAR_COLORS = {
  New: 'bg-blue-600',
  Contacted: 'bg-amber-500',
  Qualified: 'bg-green-600',
  Closed: 'bg-slate-600',
}

export default function AnalyticsView({ leads }) {
  const total = leads.length
  const countOf = (status) => leads.filter((l) => l.status === status).length

  const activeCount = countOf('New') + countOf('Contacted') + countOf('Qualified')
  const qualifiedRate = total ? Math.round((countOf('Qualified') / total) * 100) : 0
  const closedRate = total ? Math.round((countOf('Closed') / total) * 100) : 0

  const companyCounts = leads.reduce((acc, lead) => {
    const company = (lead.company || '').trim()
    if (!company) return acc
    acc[company] = (acc[company] || 0) + 1
    return acc
  }, {})

  const topCompanies = Object.entries(companyCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Analytics</h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Simple breakdown of your lead pipeline and conversion progress.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total Leads</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{total}</p>
          <p className="mt-1 text-xs text-slate-500">All recorded contacts</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Active Pipeline
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{activeCount}</p>
          <p className="mt-1 text-xs text-slate-500">New, Contacted, or Qualified</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Qualified Rate
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{qualifiedRate}%</p>
          <p className="mt-1 text-xs text-slate-500">{countOf('Qualified')} qualified leads</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Closed Rate</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{closedRate}%</p>
          <p className="mt-1 text-xs text-slate-500">{countOf('Closed')} closed deals</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">Leads by Status</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribution across the 4 pipeline stages
          </p>

          <div className="mt-5 space-y-4">
            {LEAD_STATUSES.map((status) => {
              const count = countOf(status)
              const pct = total ? Math.round((count / total) * 100) : 0
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <StatusBadge status={status} />
                    <span className="text-xs font-medium text-slate-600">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${BAR_COLORS[status]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">Leads by Company</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Top organizations in your contact list
          </p>

          {topCompanies.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No company names recorded yet. Add a company when creating or editing a lead.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {topCompanies.map(([company, count]) => (
                <li key={company} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="font-medium text-slate-800">{company}</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {count} {count === 1 ? 'lead' : 'leads'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
