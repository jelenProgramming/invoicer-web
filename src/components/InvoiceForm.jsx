import { useEffect, useState } from 'react'
import { api } from '../api'

function today() {
  return new Date().toISOString().slice(0, 10) //yyyy-mm-dd, the format <input type="date"> wants
}

function emptyItem() {
  return { description: '', quantity: 1, unit_price: 0 }
}

function lineAmount(item) {
  return (Number(item.quantity) || 0) * (Number(item.unit_price) || 0) //inputs give strings and '' while typing, || 0 keeps it from being NaN
}

export default function InvoiceForm({ onCreated, onCancel }) {
  const [clients, setClients] = useState([])
  const [form, setForm] = useState({
    client_id: '',
    issue_date: today(),
    due_date: '',
    status: 'draft',
    tax_rate: 0,
    notes: '',
  })
  const [items, setItems] = useState([emptyItem()])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    async function loadClients() {
      try {
        const list = await api.clients()
        setClients(list)
        if (list.length > 0) setForm((old) => ({ ...old, client_id: String(list[0].id) })) //preselect the first client
      } catch (err) {
        setError(err.message)
      }
    }
    loadClients()
  }, [])

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function changeItem(index, key, value) {
    const copy = [...items] //never change state in place, React wouldn't notice
    copy[index] = { ...copy[index], [key]: value }
    setItems(copy)
  }

  function addItem() {
    setItems([...items, emptyItem()])
  }

  function removeItem(index) {
    if (items.length === 1) return //the API wants at least one line
    setItems(items.filter((item, i) => i !== index))
  }

  //live totals, same math as the Invoice model on the API
  let subtotal = 0
  for (const item of items) subtotal += lineAmount(item)
  const tax = subtotal * ((Number(form.tax_rate) || 0) / 100)
  const total = subtotal + tax

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = {
        ...form,
        client_id: Number(form.client_id), //<select> values are always strings
        tax_rate: Number(form.tax_rate) || 0,
        due_date: form.due_date || null, //empty date input is '', the API wants null
        items: items.map((item) => ({
          description: item.description,
          quantity: Number(item.quantity) || 0,
          unit_price: Number(item.unit_price) || 0,
        })),
      }
      await api.createInvoice(data)
      onCreated()
    } catch (err) {
      setError(err.message)
      setBusy(false) //only on error, on success this form is closed anyway
    }
  }

  if (clients.length === 0) {
    return (
      <div className="card">
        <p className="muted-row">Add a client first, then come back to create an invoice.</p>
        <button className="btn" onClick={onCancel}>Back</button>
      </div>
    )
  }

  return (
    <form className="card iform" onSubmit={submit}>
      <h2 className="card__title">New invoice</h2>

      <div className="iform__top">
        <label className="lbl">
          Client
          <select className="field" value={form.client_id} name="client_id" onChange={change}>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="lbl">
          Status
          <select className="field" value={form.status} name="status" onChange={change}>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
          </select>
        </label>
        <label className="lbl">
          Issue date
          <input className="field" type="date" value={form.issue_date} name="issue_date" onChange={change} />
        </label>
        <label className="lbl">
          Due date
          <input className="field" type="date" value={form.due_date} name="due_date" onChange={change} />
        </label>
      </div>

      <div className="items">
        <div className="items__head">
          <span>Description</span><span>Qty</span><span>Unit €</span><span>Amount</span><span></span>
        </div>
        {/* rows have no id yet, index as key is fine because every input is controlled */}
        {items.map((item, i) => (
          <div className="items__row" key={i}>
            <input className="field" placeholder="Service or product" value={item.description} onChange={(e) => changeItem(i, 'description', e.target.value)} />
            <input className="field" type="number" min="0" step="0.01" value={item.quantity} onChange={(e) => changeItem(i, 'quantity', e.target.value)} />
            <input className="field" type="number" min="0" step="0.01" value={item.unit_price} onChange={(e) => changeItem(i, 'unit_price', e.target.value)} />
            <div className="items__amt">€{lineAmount(item).toFixed(2)}</div>
            <button type="button" className="items__del" onClick={() => removeItem(i)}>×</button>
          </div>
        ))}
        <button type="button" className="btn btn--ghost" onClick={addItem}>+ Add line</button>
      </div>

      <div className="iform__foot">
        <label className="lbl lbl--tax">
          Tax %
          <input className="field" type="number" min="0" max="100" step="0.01" value={form.tax_rate} name="tax_rate" onChange={change} />
        </label>
        <div className="totals">
          <div><span>Subtotal</span><span>€{subtotal.toFixed(2)}</span></div>
          <div><span>Tax</span><span>€{tax.toFixed(2)}</span></div>
          <div className="totals__grand"><span>Total</span><span>€{total.toFixed(2)}</span></div>
        </div>
      </div>

      <textarea className="field field--area" placeholder="Notes (optional)" value={form.notes} name="notes" onChange={change} rows={2} />

      {error && <div className="form-error">{error}</div>}
      <div className="iform__actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? 'Creating...' : 'Create invoice'}
        </button>
      </div>
    </form>
  )
}
