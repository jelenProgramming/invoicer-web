import { useState } from 'react'
import { api, saveToken } from '../api'

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login') //'login' or 'register', same form for both
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value }) //input name matches the key in form
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      let res
      if (mode === 'login') res = await api.login({ email: form.email, password: form.password })
      else res = await api.register(form)
      saveToken(res.token)
      onLogin(res.user)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  let buttonText = mode === 'login' ? 'Log in' : 'Create account'
  if (busy) buttonText = 'Please wait...'

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__brand">
          <span className="auth__mark">€</span> Invoicer
        </div>
        <p className="auth__tag">Send clean invoices. Get paid.</p>

        <div className="auth__switch">
          <button className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>
            Log in
          </button>
          <button className={mode === 'register' ? 'on' : ''} onClick={() => setMode('register')}>
            Sign up
          </button>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && <input className="field" name="name" placeholder="Your name" value={form.name} onChange={change} />}
          <input className="field" name="email" type="email" placeholder="Email" value={form.email} onChange={change} />
          <input className="field" name="password" type="password" placeholder="Password" value={form.password} onChange={change} />
          {error && <div className="auth__error">{error}</div>}
          <button className="auth__btn" type="submit" disabled={busy}>
            {buttonText}
          </button>
        </form>
      </div>
    </div>
  )
}
