import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import { DEMO_LEADS } from './data/demoLeads'
import AuthForm from './components/AuthForm'
import Navbar from './components/Navbar'
import DashboardView from './components/DashboardView'
import LeadsList from './components/LeadsList'
import LeadForm from './components/LeadForm'

const DEMO_USER_KEY = 'leadflow_demo_user'
const DEMO_LEADS_KEY = 'leadflow_demo_leads'

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'leads', label: 'All Leads' },
  { id: 'add', label: 'Add Lead' },
]

function App() {
  const [sessionUser, setSessionUser] = useState(null)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [leads, setLeads] = useState([])
  const [activeTab, setActiveTab] = useState('dashboard')

  useEffect(() => {
    const savedDemoUser = localStorage.getItem(DEMO_USER_KEY)
    if (savedDemoUser) {
      setSessionUser({ email: savedDemoUser })
      setIsDemoMode(true)
      setAuthLoading(false)
      return
    }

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
    if (!sessionUser) return

    if (isDemoMode || !isSupabaseConfigured) {
      const saved = localStorage.getItem(DEMO_LEADS_KEY)
      if (saved) {
        setLeads(JSON.parse(saved))
      } else {
        localStorage.setItem(DEMO_LEADS_KEY, JSON.stringify(DEMO_LEADS))
        setLeads(DEMO_LEADS)
      }
      return
    }

    supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setLeads(data)
      })
  }, [sessionUser, isDemoMode])

  function handleDemoLogin(email) {
    localStorage.setItem(DEMO_USER_KEY, email)
    setIsDemoMode(true)
    setSessionUser({ email })
  }

  async function handleSignOut() {
    if (isDemoMode) {
      localStorage.removeItem(DEMO_USER_KEY)
      setIsDemoMode(false)
      setSessionUser(null)
      return
    }
    if (supabase) {
      await supabase.auth.signOut()
    }
    setSessionUser(null)
  }

  async function handleAddLead(newLead) {
    if (isDemoMode || !isSupabaseConfigured) {
      const created = {
        ...newLead,
        id: `demo-${Date.now()}`,
        created_at: new Date().toISOString(),
      }
      const updated = [created, ...leads]
      setLeads(updated)
      localStorage.setItem(DEMO_LEADS_KEY, JSON.stringify(updated))
      setActiveTab('leads')
      return
    }

    const { data, error } = await supabase
      .from('leads')
      .insert([{ ...newLead, user_id: sessionUser.id }])
      .select()
      .single()

    if (error) throw error
    setLeads((prev) => [data, ...prev])
    setActiveTab('leads')
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Loading LeadFlow...
      </div>
    )
  }

  if (!sessionUser) {
    return <AuthForm onDemoLogin={handleDemoLogin} />
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Navbar
        userEmail={sessionUser.email}
        isDemoMode={isDemoMode}
        onSignOut={handleSignOut}
      />

      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl gap-6 px-4">
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 py-3 text-sm font-medium ${
                  active
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView leads={leads} onNavigate={setActiveTab} />
        )}
        {activeTab === 'leads' && (
          <LeadsList leads={leads} onAddClick={() => setActiveTab('add')} />
        )}
        {activeTab === 'add' && (
          <LeadForm
            onSubmit={handleAddLead}
            onCancel={() => setActiveTab('leads')}
          />
        )}
      </main>
    </div>
  )
}

export default App
