# Chinergy WMS — Wireframe / Mock Screens (v2)

Interactive wireframes with mock data. No backend — everything runs in the browser for review and sign-off.

## Run
```bash
cd wms-mockup
npm install
npm run dev
```
Opens at http://localhost:5173 — login screen at `/#/login`.

## What's new in v2
- **Sidebar**: Chinergy orange gradient, pinwheel logo, groups (Masters / Transactions / Insights) collapsible & closed by default; Calendar + Settings + plan footer pinned at bottom
- **Topbar**: menu toggle, page name, Group/Company/Location switchers, global search, light/dark theme toggle, notification bell with unread count, avatar menu (profile / settings / log out)
- **Reusable DataTable** on every list: Sl. No., search across all columns, click-to-sort with arrows, paging 10/20/50/All, First/Prev/Next/Last + Page X of Y, Export to Excel (.xlsx, bold headers, auto-sized columns), row actions (👁 view, 🗑 delete, custom e.g. Generate QR); badge columns sort/export by real text
- **Masters**: Items (Low/OK stock status, + New item works), Customers, Suppliers (star ratings), Locations & Bins (cards, Google Maps popup, bins with auto volume & Empty/Partial/Full status, + Add bin live), Companies/Group, Tax & UoM (tax rates, units, per-company document number series with sample format)
- **Common form blocks** reused in Customer/Supplier/Company forms: dynamic custom fields (+/×), billing+shipping address with "same as billing", logo/PDF upload (5 MB validation, View link), contact & working hours
- **Profile page**: photo upload (image, max 5 MB), basic details (role read-only), change password with mismatch error, MFA status
- **Calendar**: month view with prev/today/next, click a day to add an event (all-day, times, reminder, location, notes, colour), upcoming list with delete — new events appear in the notification bell
- **Settings**: General (incl. dark-mode toggle), Users & Roles (invite works), Security, Alerts & Notifications matrix, WhatsApp Chatbot (sample chat), Integrations & API (generate API key), Subscription usage

## Stack
Vite + React 18 + TypeScript + React Router + xlsx-js-style (Excel export). Plain CSS with light/dark themes.
