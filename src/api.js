const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '') //strip a trailing slash so I never get "//api"

// region token
// I store the token in localStorage so a refresh keeps you logged in
export function getToken() {
  return localStorage.getItem('invoicer_token')
}

export function saveToken(token) {
  localStorage.setItem('invoicer_token', token)
}

export function clearToken() {
  localStorage.removeItem('invoicer_token')
}
// endregion

// region requests
function makeHeaders() {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' } //Accept json so Laravel answers errors with json, not an html page
  const token = getToken()
  if (token) headers.Authorization = 'Bearer ' + token
  return headers
}

async function send(path, method = 'GET', data = null) {
  const options = { method, headers: makeHeaders() }
  if (data) options.body = JSON.stringify(data)

  const res = await fetch(API_URL + path, options)
  if (res.status === 401) {
    clearToken() //token expired or was revoked, no point keeping it
    throw new Error('Session expired. Please log in again.')
  }

  let body = {}
  try {
    body = await res.json()
  } catch {
    //some responses have no json body, that's fine
  }
  if (!res.ok) throw new Error(body.message || 'Request failed') //Laravel puts validation errors in message too
  return body
}

export const api = {
  register: (data) => send('/api/register', 'POST', data),
  login: (data) => send('/api/login', 'POST', data),
  logout: () => send('/api/logout', 'POST'),
  me: () => send('/api/me'),

  stats: () => send('/api/stats'),

  clients: () => send('/api/clients'),
  createClient: (data) => send('/api/clients', 'POST', data),
  deleteClient: (id) => send('/api/clients/' + id, 'DELETE'),

  invoices: () => send('/api/invoices'),
  createInvoice: (data) => send('/api/invoices', 'POST', data),
  deleteInvoice: (id) => send('/api/invoices/' + id, 'DELETE'),
}
// endregion

// region pdf
// a plain <a href> can't send the Authorization header, so I fetch the pdf myself and save the blob
export async function downloadPdf(invoice) {
  const res = await fetch(API_URL + '/api/invoices/' + invoice.id + '/pdf', { headers: makeHeaders() })
  if (!res.ok) throw new Error('Could not generate PDF')

  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = invoice.number + '.pdf'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url) //free the blob, otherwise it stays in memory until the tab closes
}
// endregion
