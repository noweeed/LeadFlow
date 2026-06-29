import { isSupabaseConfigured } from './lib/supabase'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-sm font-bold text-white">
              LF
            </span>
            <h1 className="text-lg font-semibold text-slate-900">LeadFlow</h1>
          </div>
          <span className="text-xs text-slate-500">
            {isSupabaseConfigured ? 'Supabase Connected' : 'Local Demo Mode'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Welcome to LeadFlow
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Simple CRM shell initialized. Auth and lead management coming next.
          </p>
        </div>
      </main>
    </div>
  )
}

export default App
