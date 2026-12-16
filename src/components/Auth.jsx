import { useState } from 'react'
import { api, token } from '../api'

export default function Auth({ onAuthed }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const fn = mode === 'login' ? api.login : api.register
      const payload = mode === 'login' ? { email: form.email, password: form.password } : form
      const res = await fn(payload)
      token.set(res.token)
      onAuthed(res.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  let buttonText = mode === 'login' ? 'Log in' : 'Create account'
  if (busy) buttonText = 'Please wait...'

  return (
    <div className="auth">
      <div className="auth__card">
        <h1 className="auth__brand">Invoicer</h1>
        <p className="auth__tag">Invoices, clients and who still owes you.</p>

        <div className="auth__switch">
          <button className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>
            Log in
          </button>
          <button className={mode === 'register' ? 'on' : ''} onClick={() => setMode('register')}>
            Sign up
          </button>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <input className="field" placeholder="Your name" value={form.name} onChange={set('name')} />
          )}
          <input className="field" type="email" autoComplete="email" placeholder="Email" value={form.email} onChange={set('email')} />
          <div className="auth__pw">
            <input
              className="field"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Password"
              value={form.password}
              onChange={set('password')}
            />
            <button
              type="button"
              className="auth__pwToggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {error && <div className="auth__error">{error}</div>}
          <button className="auth__btn" type="submit" disabled={busy}>
            {buttonText}
          </button>
        </form>
      </div>
    </div>
  )
}
