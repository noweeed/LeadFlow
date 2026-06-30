import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import { DEMO_LEADS } from './data/demoLeads'
import AuthForm from './components/AuthForm'
import Navbar from './components/Navbar'
import DashboardCards from './components/DashboardCards'

const DEMO_USER_KEY = 'leadflow_demo_user'
const DEMO_LEADS_KEY = 'leadflow_demo_leads'

function App() {
  const [sessionUser, setSessionUser] = useState(null)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [leads, setLeads] = useState([])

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

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600">Overview of your leads and pipeline status.</p>
        </div>

        <DashboardCards leads={leads} />
      </main>
    </div>
  )
}

export default App
