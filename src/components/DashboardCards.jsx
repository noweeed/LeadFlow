export default function DashboardCards({ leads }) {
  const total = leads.length
  const countByStatus = (status) => leads.filter((lead) => lead.status === status).length

  const cards = [
    { label: 'Total Leads', value: total, note: 'All contacts in pipeline' },
    { label: 'New', value: countByStatus('New'), note: 'Awaiting first outreach' },
    { label: 'Contacted', value: countByStatus('Contacted'), note: 'Initial message sent' },
    { label: 'Qualified', value: countByStatus('Qualified'), note: 'Active opportunities' },
    { label: 'Closed', value: countByStatus('Closed'), note: 'Completed deals' },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-lg border border-slate-200 bg-white p-4"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {card.label}
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{card.value}</p>
          <p className="mt-1 text-xs text-slate-500">{card.note}</p>
        </div>
      ))}
    </div>
  )
}
