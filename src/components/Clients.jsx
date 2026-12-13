import { useEffect, useState } from 'react'
import { api } from '../api'

const emptyClient = { name: '', email: '', address: '' }

export default function Clients() {
  const [clients, setClients] = useState([])
  const [form, setForm] = useState(emptyClient)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    try {
      setClients(await api.clients())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function add(e) {
    e.preventDefault()
    if (!form.name.trim()) return //name is the only required field
    setBusy(true)
    setError('')
    try {
      await api.createClient(form)
      setForm(emptyClient)
      load()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  async function remove(id) {
    if (!confirm('Delete this client and all their invoices?')) return //the API cascades, so the invoices really are gone
    try {
      await api.deleteClient(id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="clients">
      <form className="card cform" onSubmit={add}>
        <h2 className="card__title">Add a client</h2>
        <div className="cform__grid">
          <input className="field" name="name" placeholder="Client name *" value={form.name} onChange={change} />
          <input className="field" name="email" type="email" placeholder="Email" value={form.email} onChange={change} />
        </div>
        <textarea className="field field--area" name="address" placeholder="Address (optional)" value={form.address} onChange={change} rows={2} />
        {error && <div className="form-error">{error}</div>}
        <button className="btn btn--primary" type="submit" disabled={busy}>
          {busy ? 'Saving...' : 'Add client'}
        </button>
      </form>

      <div className="card">
        <h2 className="card__title">Your clients</h2>
        {clients.length === 0 && <p className="muted-row">No clients yet.</p>}
        {clients.length > 0 && (
          <ul className="clist">
            {clients.map((client) => (
              <li key={client.id} className="clist__row">
                <div>
                  <div className="clist__name">{client.name}</div>
                  <div className="clist__sub">
                    {client.email || 'no email'} | {client.invoices_count} invoices
                  </div>
                </div>
                <button className="clist__del" onClick={() => remove(client.id)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
