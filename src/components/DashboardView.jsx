import DashboardCards from './DashboardCards'
import StatusBadge from './StatusBadge'

export default function DashboardView({ leads, onNavigate, onImportClick }) {
  const recentLeads = leads.slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Overview of your leads and pipeline status.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onImportClick}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Import CSV
          </button>
          <button
            type="button"
            onClick={() => onNavigate('add')}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Add Lead
          </button>
        </div>
      </div>

      <DashboardCards leads={leads} />

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
          <h2 className="text-base font-semibold text-slate-900">Recent Leads</h2>
          <button
            type="button"
            onClick={() => onNavigate('leads')}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            View all leads
          </button>
        </div>

        {recentLeads.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            No leads yet. Click &ldquo;Add Lead&rdquo; to create your first contact.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {recentLeads.map((lead) => (
              <li
                key={lead.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">{lead.name}</p>
                  <p className="text-xs text-slate-500">
                    {lead.company ? `${lead.company} · ` : ''}
                    {lead.email}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={lead.status} />
                  <span className="text-xs text-slate-400">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
