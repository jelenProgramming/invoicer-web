import { useEffect, useState } from 'react'
import { api, getToken, clearToken } from './api'
import Auth from './components/Auth'
import Invoices from './components/Invoices'
import Clients from './components/Clients'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('invoices')

  useEffect(() => {
    async function loadUser() {
      if (getToken()) {
        try {
          setUser(await api.me()) //saved token still works, skip the login screen
        } catch {
          clearToken()
        }
      }
      setLoading(false)
    }
    loadUser()
  }, [])

  async function logout() {
    try {
      await api.logout()
    } catch {
      //even if the server call fails, I still log out locally
    }
    clearToken()
    setUser(null)
  }

  if (loading) return <div className="boot">Loading...</div>
  if (!user) return <Auth onLogin={setUser} />

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__brand">
          <span className="topbar__mark">€</span>
          <span className="topbar__name">Invoicer</span>
        </div>
        <nav className="tabs">
          <button className={tab === 'invoices' ? 'tab tab--on' : 'tab'} onClick={() => setTab('invoices')}>
            Invoices
          </button>
          <button className={tab === 'clients' ? 'tab tab--on' : 'tab'} onClick={() => setTab('clients')}>
            Clients
          </button>
        </nav>
        <div className="topbar__user">
          <span className="topbar__who">{user.name}</span>
          <button className="topbar__out" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <main className="main">
        {tab === 'invoices' && <Invoices />}
        {tab === 'clients' && <Clients />}
      </main>
    </div>
  )
}
