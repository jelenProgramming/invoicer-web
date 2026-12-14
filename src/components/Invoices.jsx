import { useEffect, useState } from 'react'
import { api, downloadPdf } from '../api'
import InvoiceForm from './InvoiceForm'

//api sends dates as utc midnight, new Date() would show the day before west of utc
const format_date = (iso) => iso.slice(0, 10).split('-').reverse().join('/')

//put validates the whole invoice, so the status goes back with everything else
const invoice_with_status = (inv, status) => ({
  client_id: inv.client_id,
  issue_date: inv.issue_date.slice(0, 10),
  due_date: inv.due_date ? inv.due_date.slice(0, 10) : null,
  status,
  tax_rate: inv.tax_rate,
  notes: inv.notes,
  items: inv.items.map(({ description, quantity, unit_price }) => ({ description, quantity, unit_price })),
})

const money = (n) => '€' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

//same rule as the api: a draft never reached the client, so it can't be late
const today = new Date().toLocaleDateString('sv') //sv gives yyyy-mm-dd in local time
const is_overdue = (inv) => inv.status === 'sent' && inv.due_date && inv.due_date.slice(0, 10) < today

function Balance({ stats }) { //the one question on this page: does anyone still owe me, and is it late
  if (!stats) return null
  if (stats.outstanding === 0) {
    return (
      <section className="balance balance--paid">
        <p className="balance__big">Everything is paid.</p>
        <p>{money(stats.paid)} from {stats.count} {stats.count === 1 ? 'invoice' : 'invoices'}.</p>
      </section>
    )
  }
  return (
    <section className={`balance ${stats.overdue > 0 ? 'balance--late' : ''}`}>
      <p className="balance__big">{money(stats.outstanding)} unpaid</p>
      <p>
        {stats.overdue > 0 ? `${money(stats.overdue)} of it is past the due date.` : 'None of it is past the due date.'}
        {' '}{money(stats.paid)} paid so far.
      </p>
    </section>
  )
}

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [stats, setStats] = useState(null)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [pdfBusy, setPdfBusy] = useState(null)

  function load() {
    api.invoices().then(setInvoices).catch((e) => setError(e.message))
    api.stats().then(setStats).catch(() => {})
  }

  useEffect(load, [])

  async function remove(id) {
    if (!confirm('Delete this invoice?')) return
    setError('')
    try {
      await api.deleteInvoice(id)
      load()
    } catch (err) {
      setError(err.message) //otherwise a failed delete looks like nothing happened
    }
  }

  async function changeStatus(inv, status) {
    setError('')
    try {
      await api.updateInvoice(inv.id, invoice_with_status(inv, status))
      load() //stats move too when something gets paid
    } catch (err) {
      setError(err.message)
    }
  }

  async function getPdf(inv) {
    setPdfBusy(inv.id)
    try {
      await downloadPdf(inv)
    } catch (e) {
      setError(e.message)
    } finally {
      setPdfBusy(null)
    }
  }

  if (creating) {
    return (
      <InvoiceForm
        onCreated={() => { setCreating(false); load() }}
        onCancel={() => setCreating(false)}
      />
    )
  }

  return (
    <div className="invoices">
      <Balance stats={stats} />

      <div className="invoices__bar">
        <h2 className="section-h">Invoices</h2>
        <button className="btn btn--primary" onClick={() => setCreating(true)}>+ New invoice</button>
      </div>

      {error && <div className="form-error">{error}</div>}

      {invoices.length === 0 ? (
        <p>No invoices yet. Create your first one.</p>
      ) : (
        <div className="invtable">
          <div className="invtable__head">
            <span>Number</span><span>Client</span><span>Issued</span><span>Due</span><span>Status</span><span className="r">Total</span><span></span>
          </div>
          {invoices.map((inv) => (
            <div className={`invtable__row invtable__row--${is_overdue(inv) ? 'late' : inv.status}`} key={inv.id}>
              <span className="invtable__num">{inv.number}</span>
              <span className="invtable__client">{inv.client?.name}</span>
              <span className="invtable__date">{format_date(inv.issue_date)}</span>
              <span className="invtable__due">{inv.due_date ? format_date(inv.due_date) : ''}{is_overdue(inv) && ', overdue'}</span>
              <span className="invtable__status">
                <select aria-label="Status" className="field" value={inv.status} onChange={(e) => changeStatus(inv, e.target.value)}>
                  <option value="draft">draft</option>
                  <option value="sent">sent</option>
                  <option value="paid">paid</option>
                </select>
              </span>
              <span className="r invtable__total">{money(inv.total)}</span>
              <span className="invtable__actions">
                <button className="link" onClick={() => getPdf(inv)} disabled={pdfBusy === inv.id}>
                  {pdfBusy === inv.id ? 'PDF...' : 'PDF'}
                </button>
                <button className="link link--quiet" onClick={() => remove(inv.id)}>Delete</button>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
