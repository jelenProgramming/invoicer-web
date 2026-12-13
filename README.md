# Invoicer - Web

React + Vite dashboard for the Invoicer API. Sign up, add clients, build
invoices with line items and live totals, set status, and download a PDF.

Live: https://invoicer-web-five.vercel.app
API: [jelenProgramming/invoicer-api](https://github.com/jelenProgramming/invoicer-api) (Laravel)

Stack: React 18, Vite 5, plain CSS, `fetch` for the API calls.

## Run locally

```bash
npm install
cp .env.example .env       # point VITE_API_URL at your API
npm run dev
```

Make sure the Laravel API is running (see [invoicer-api](https://github.com/jelenProgramming/invoicer-api)).

## Deploy to Vercel

Push to GitHub, import on Vercel, framework preset **Vite**. Set the env var
`VITE_API_URL` to your deployed Railway API URL (no trailing slash).

## Notes

The auth token is kept in `localStorage`. The PDF download fetches the file
with the auth header attached, then saves it client-side.
