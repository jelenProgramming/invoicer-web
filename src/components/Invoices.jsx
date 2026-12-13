import { useEffect, useState } from 'react'
import { api, downloadPdf } from '../api'
import InvoiceForm from './InvoiceForm'

function money(n) {
  return '€' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) //1234.5 -> €1,234.50
}

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [stats, setStats] = useState(null)
  const [creating, setCreating] = useState(false) //true shows the form instead of the list
  const [error, setError] = useState('')
  const [pdfId, setPdfId] = useState(null) //id of the invoice whose pdf is downloading right now

  async function load() {
    try {
      setInvoices(await api.invoices())
      setStats(await api.stats())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function remove(id) {
    if (!confirm('Delete this invoice?')) return
    try {
      await api.deleteInvoice(id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function getPdf(invoice) {
    setPdfId(invoice.id)
    try {
      await downloadPdf(invoice)
    } catch (err) {
      setError(err.message)
    }
    setPdfId(null)
  }

  function created() {
    setCreating(false)
    load() //reload so the new invoice and the new stats show up
  }

  if (creating) {
    return (
      <InvoiceForm
        onCreated={created}
        onCancel={() => setCreating(false)}
      />
    )
  }

  return (
    <div className="invoices">
      {stats && (
        <div className="statcards">
          <div className="statcard">
            <div className="statcard__value">{money(stats.total_invoiced)}</div>
            <div className="statcard__label">Total invoiced</div>
          </div>
          <div className="statcard statcard--ok">
            <div className="statcard__value">{money(stats.paid)}</div>
            <div className="statcard__label">Paid</div>
          </div>
          <div className="statcard statcard--warn">
            <div className="statcard__value">{money(stats.outstanding)}</div>
            <div className="statcard__label">Outstanding</div>
          </div>
          <div className="statcard">
            <div className="statcard__value">{stats.count}</div>
            <div className="statcard__label">Invoices</div>
          </div>
        </div>
      )}

      <div className="invoices__bar">
        <h2 className="section-h">Invoices</h2>
        <button className="btn btn--primary" onClick={() => setCreating(true)}>+ New invoice</button>
      </div>

      {error && <div className="form-error">{error}</div>}

      {invoices.length === 0 && <div className="card muted-row">No invoices yet. Create your first one.</div>}
      {invoices.length > 0 && (
        <div className="card invtable">
          <div className="invtable__head">
            <span>Number</span><span>Client</span><span>Issued</span><span>Status</span><span className="r">Total</span><span></span>
          </div>
          {invoices.map((invoice) => (
            <div className="invtable__row" key={invoice.id}>
              <span className="invtable__num">{invoice.number}</span>
              <span>{invoice.client.name}</span>
              <span className="invtable__date">{new Date(invoice.issue_date).toLocaleDateString('en-GB')}</span>
              <span><span className={'badge badge--' + invoice.status}>{invoice.status}</span></span>
              <span className="r invtable__total">{money(invoice.total)}</span>
              <span className="invtable__actions">
                <button className="mini" onClick={() => getPdf(invoice)} disabled={pdfId === invoice.id}>
                  {pdfId === invoice.id ? '...' : 'PDF'}
                </button>
                <button className="mini mini--del" onClick={() => remove(invoice.id)}>×</button>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
