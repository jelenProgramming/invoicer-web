# Invoicer - Web

React + Vite dashboard for the Invoicer API. Sign up, add clients, build
invoices with line items and live totals, set status, and download a PDF.

- Live: https://invoicer-web-five.vercel.app
- API (Laravel + Sanctum + dompdf): [jelenProgramming/invoicer-api](https://github.com/jelenProgramming/invoicer-api)

## Stack

React 18, Vite 5, plain CSS. No router or state library, the app has two tabs
(Invoices, Clients) and a login screen, so `useState` is enough.

## Run locally

```bash
npm install
cp .env.example .env       # point VITE_API_URL at your API
npm run dev                # http://localhost:5173
```

Make sure the API is running (see [invoicer-api](https://github.com/jelenProgramming/invoicer-api), `php artisan serve`).

## Deploy to Vercel

Push to GitHub, import on Vercel, framework preset **Vite**. Set the env var
`VITE_API_URL` to your deployed API URL (no trailing slash).

## Notes

The auth token is kept in `localStorage`. The PDF download fetches the file
with the auth header attached, then saves it client-side (a normal link
can't send the header).
