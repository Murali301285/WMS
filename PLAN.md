# WMS — Project Plan
**Chinergy Warehousing-as-a-Service (Multi-client 3PL WMS)** · Draft v1.0 · 2026-06-10

---

## 1. Understanding of the Requirement

A multi-tenant, barcode-driven Warehouse Management System for Chinergy's WaaS business. Customers (individuals or organizations) co-locate inventory in shared warehouses and are billed per unit/transaction.

**Entity hierarchy**

```
Organization ─┬─ Company 1 ─┬─ Warehouse WH01 ─┬─ Zone A ─┬─ Rack A01 ─┬─ Level 01 ─ Bin 01..n (Location)
              │             │                  │          └─ Rack A02   └─ Level 02 ...
              │             └─ Warehouse WH02  └─ Zone B ...
              └─ Company 2 ...
Customer = Individual OR Organization (tenant whose goods are stored)
Location code: WH01-A01-01-01 (Warehouse-Rack-Level-Bin), each with its own barcode
```

**Inventory hierarchy:** Customer → SKU → Lot/Batch (optional, for expiry/recall) → **Handling Unit (HU)** — the core barcode entity; everything moves as an HU.

**Barcode types:** Location (`LOC000012`), Handling Unit (`HU000123`), SKU/EAN (customer-supplied, e.g. `8901234567890`).

**14 functional modules** (from the process doc):

| # | Module | # | Module |
|---|--------|---|--------|
| 1 | Customer Master | 8 | Kitting (BOM-based) |
| 2 | SKU Master | 9 | Order Processing (SO) |
| 3 | Inbound (ASN → Gate Entry → GRN → HU) | 10 | Picking (pick list, scan-confirm) |
| 4 | Putaway (scan HU → scan Location) | 11 | Packing (validate, packing slip) |
| 5 | Inventory Storage (live stock) | 12 | Dispatch (invoice, e-way bill, DO) |
| 6 | Internal Movement | 13 | Delivery Tracking (POD) |
| 7 | Break Bulk (HU split) | 14 | Billing Engine (storage + transaction) |

**Dashboards:** Customer portal (stock, aging, order status) · Warehouse ops (occupancy, receipts, dispatches, productivity) · Management (revenue/customer, utilization, SKU movement).

**Alerts:** Email at launch; SMS and WhatsApp planned later — design the notification layer as pluggable channel adapters from day one.

**Delivery approach:** Wireframes/mock screens with mock data first → sign-off → DB schema + business logic.

---

## 2. Suggestions

1. **Zone level in hierarchy** — the doc shows Zones (A, B) but the location code skips them. Recommend `WH01-A-A01-01-01` or keep zone as a location attribute. Decide before barcode label printing.
2. **Stock allocation strategy** — support FIFO/FEFO (expiry-first) at SKU level; critical for clients like "XYZ Medical".
3. **Cycle counting module** — not in the doc, but essential for 3PL credibility and client audits. Add in V2.
4. **Stock adjustment with approval workflow** — damages, shortages, write-offs need maker-checker control.
5. **Notification service as an abstraction** — one `notifications` table + channel adapters (Email = SMTP/SES now; SMS = MSG91/Twilio, WhatsApp = WhatsApp Business Cloud API later). Triggers: ASN arrival, GRN complete, low stock, expiry approaching, dispatch, invoice generated.
6. **Multi-tenancy isolation** — every transactional row carries `customer_id`; enforce with PostgreSQL Row-Level Security so a portal user can never query another tenant's stock even via a bug.
7. **Immutable audit trail** — append-only `scan_history` / `inventory_ledger`; never UPDATE quantity in place, derive stock from ledger or maintain both with reconciliation.
8. **Barcode symbology** — Code 128 for LOC/HU labels (dense, alphanumeric); print via ZPL (Zebra) or browser PDF. QR optional for mobile-camera scanning.
9. **Scanning hardware** — keyboard-wedge USB/Bluetooth scanners work with plain input fields (no driver work); add camera scanning (html5-qrcode) in the mobile web view.
10. **Reservation model** — picking must reserve inventory (`available = on_hand − reserved`) to prevent double allocation across concurrent orders.
11. **Billing engine** — rate cards per customer per activity (storage/day, receiving, dispatch, kitting, break-bulk per unit) with effective dates; nightly job snapshots occupied locations for storage billing; GST-compliant invoice numbering.
12. **Idempotent scan APIs** — handhelds on flaky Wi-Fi will retry; every scan posts a client-generated UUID so duplicates are rejected server-side.

---

## 3. Tech Stack (Recommended)

| Layer | Choice | Why |
|-------|--------|-----|
| Database | **PostgreSQL 16** | Confirmed. RLS for tenancy, JSONB for flexible SKU attrs, partitioning for ledger tables |
| Backend | **Node.js + NestJS (TypeScript)** | Modular architecture, guards/interceptors for RBAC & audit, one language across stack |
| ORM | **Prisma** | Type-safe queries, migration management |
| Frontend | **React 18 + Vite + TypeScript** | Fast dev, responsive desktop + handheld views from one codebase |
| UI library | **Ant Design** (production) | Enterprise data tables, forms, built for back-office apps. (Mockups use plain CSS — zero-dependency) |
| State/data | TanStack Query + Zustand | Server cache + light client state |
| Auth | JWT access (15 min) + rotating refresh tokens; **argon2id** password hashing | Industry standard |
| Queues/jobs | **BullMQ + Redis** | Notification dispatch, nightly storage-billing job, label print jobs |
| Files | S3-compatible (AWS S3 / MinIO) | POD images, ASN uploads, invoices |
| Barcode | `bwip-js` (generate), ZPL templates (print), html5-qrcode (camera scan) | |
| API docs | OpenAPI via NestJS Swagger | Contract for future mobile app |
| Deploy | Docker Compose → single VM to start; Nginx TLS reverse proxy | Right-sized for 20–50 customers |
| CI/CD | GitHub Actions: lint, test, build, migrate, deploy | |

---

## 4. Security & Industry-Standard Practices

**Authentication & authorization**
- RBAC roles: Super Admin, Org Admin, Warehouse Manager, Supervisor, Operator (floor), Billing, Customer Portal User. Permissions checked server-side per endpoint (NestJS guards), never trust the client.
- MFA (TOTP) for admin roles; account lockout + login throttling; session invalidation on password change.

**OWASP Top-10 controls**
- All input validated with `class-validator` DTOs; ORM-parameterized queries only (no string SQL) → SQLi safe.
- Output encoding via React (XSS), CSP headers, `helmet`, CORS allow-list.
- IDs: non-sequential UUIDs externally; object-level authorization on every fetch (no IDOR).
- Rate limiting per IP and per user; request size limits; file-upload type/size validation + virus scan hook.

**Data protection**
- TLS 1.2+ everywhere; secrets in env vault (not in repo); encrypted DB backups with tested restore (RPO ≤ 24 h).
- PostgreSQL RLS for tenant isolation; least-privilege DB users (app user ≠ migration user).
- PII minimization; audit log of every read/write on customer data; data retention policy for logs.

**Operational integrity**
- Append-only inventory ledger + scan history (who/what/where/when on every movement).
- Maker-checker on adjustments and rate-card changes; soft delete everywhere; daily inventory reconciliation report.
- Structured logging (no secrets in logs), health checks, error monitoring (Sentry), uptime alerts.

---

## 5. Database (high-level, detailed DDL after wireframe sign-off)

- **Masters:** organizations, companies, warehouses, zones, racks, locations, customers, skus, lots, users, roles, billing_rate_cards
- **Transactions:** asn, asn_lines, gate_entries, grn, grn_lines, handling_units, hu_contents, putaway_tasks, movements, sales_orders, so_lines, pick_lists, pick_tasks, packing, dispatch_orders, deliveries, kitting_orders, breakbulk_orders, billing_transactions, invoices
- **Ledger/audit:** inventory_ledger, scan_history, user_activity, notifications

---

## 6. Roadmap

| Phase | Scope | Status |
|-------|-------|--------|
| **0 — Wireframes** | All 14 modules + 3 dashboards + mobile handheld views, mock data (this delivery) | ✅ Now |
| **1 — Core (V1)** | Auth/RBAC, masters, ASN→GRN, barcode print, putaway, inventory, picking, packing, dispatch, email alerts | After sign-off |
| **2 — V2** | Break bulk, kitting, billing engine + invoicing, customer portal, cycle count, adjustments | |
| **3 — V3** | Mobile app/PWA, SMS + WhatsApp channels, transport/POD, analytics dashboards | |

---

*Wireframe app: `wms-mockup/` — Node.js (Vite + React + TS), runs with `npm install && npm run dev`. All screens use mock data only; no backend yet.*
