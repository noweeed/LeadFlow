import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import AuthForm from './components/AuthForm'
import Navbar from './components/Navbar'
import DashboardView from './components/DashboardView'
import LeadsList from './components/LeadsList'
import LeadForm from './components/LeadForm'
import CsvUploadModal from './components/CsvUploadModal'
import AnalyticsView from './components/AnalyticsView'
import SendEmailModal from './components/SendEmailModal'

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'leads', label: 'All Leads' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'add', label: 'Add Lead' },
]

function App() {
  const [sessionUser, setSessionUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [leadsLoading, setLeadsLoading] = useState(false)
  const [leadsError, setLeadsError] = useState('')
  const [leads, setLeads] = useState([])
  const [activeTab, setActiveTab] = useState('dashboard')
  const [editingLead, setEditingLead] = useState(null)
  const [showCsvModal, setShowCsvModal] = useState(false)
  const [emailLead, setEmailLead] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSessionUser(data.session?.user ?? null)
      setAuthLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionUser(session?.user ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!sessionUser || !isSupabaseConfigured) {
      setLeads([])
      return
    }

    setLeadsError('')
    setLeadsLoading(true)
    supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setLeadsError(error.message || 'Failed to load leads.')
        } else if (data) {
          setLeads(data)
        }
        setLeadsLoading(false)
      })
  }, [sessionUser])

  async function handleSignOut() {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setSessionUser(null)
    setLeads([])
  }

  async function handleAddLead(newLead) {
    setLeadsError('')
    const { data, error } = await supabase
      .from('leads')
      .insert([{ ...newLead, user_id: sessionUser.id }])
      .select()
      .single()

    if (error) throw error
    setLeads((prev) => [data, ...prev])
    setActiveTab('leads')
  }

  async function handleBulkAddLeads(newLeads) {
    setLeadsError('')
    const rows = newLeads.map((lead) => ({ ...lead, user_id: sessionUser.id }))
    const { data, error } = await supabase.from('leads').insert(rows).select()

    if (error) throw error
    if (data) {
      setLeads((prev) => [...data, ...prev])
    }
    setActiveTab('leads')
  }

  async function handleUpdateLead(id, updates) {
    setLeadsError('')
    const { data, error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      setLeadsError(error.message || 'Failed to update lead.')
      throw error
    }
    setLeads((prev) => prev.map((lead) => (lead.id === id ? data : lead)))
    setEditingLead(null)
    setActiveTab('leads')
  }

  async function handleDeleteLead(id) {
    setLeadsError('')
    const { error } = await supabase.from('leads').delete().eq('id', id)
    if (error) {
      setLeadsError(error.message || 'Failed to delete lead.')
      return
    }
    setLeads((prev) => prev.filter((lead) => lead.id !== id))
  }

  function handleStartEdit(lead) {
    setEditingLead(lead)
    setActiveTab('add')
  }

  function handleTabChange(tabId) {
    if (tabId !== 'add') {
      setEditingLead(null)
    }
    setActiveTab(tabId)
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Loading LeadFlow...
      </div>
    )
  }

  if (!sessionUser) {
    return <AuthForm />
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Navbar userEmail={sessionUser.email} onSignOut={handleSignOut} />

      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4">
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id
            const label = tab.id === 'add' && editingLead ? 'Edit Lead' : tab.label
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`whitespace-nowrap border-b-2 py-3 text-sm font-medium ${
                  active
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {leadsError && (
          <div className="mb-4 flex items-center justify-between rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            <span>{leadsError}</span>
            <button
              type="button"
              onClick={() => setLeadsError('')}
              className="ml-4 text-xs font-medium underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {leadsLoading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading leads...
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                leads={leads}
                onNavigate={handleTabChange}
                onImportClick={() => setShowCsvModal(true)}
              />
            )}
            {activeTab === 'leads' && (
              <LeadsList
                leads={leads}
                onAddClick={() => handleTabChange('add')}
                onImportClick={() => setShowCsvModal(true)}
                onEmailClick={(lead) => setEmailLead(lead)}
                onEditClick={handleStartEdit}
                onDeleteClick={handleDeleteLead}
                onStatusChange={(id, status) => handleUpdateLead(id, { status })}
              />
            )}
            {activeTab === 'analytics' && <AnalyticsView leads={leads} />}
            {activeTab === 'add' && (
              <LeadForm
                initialData={editingLead}
                onSubmit={(payload) =>
                  editingLead
                    ? handleUpdateLead(editingLead.id, payload)
                    : handleAddLead(payload)
                }
                onCancel={() => {
                  setEditingLead(null)
                  setActiveTab('leads')
                }}
              />
            )}
          </>
        )}
      </main>

      {showCsvModal && (
        <CsvUploadModal
          onImport={handleBulkAddLeads}
          onClose={() => setShowCsvModal(false)}
        />
      )}

      {emailLead && (
        <SendEmailModal
          lead={emailLead}
          onClose={() => setEmailLead(null)}
        />
      )}
    </div>
  )
}

export default App
