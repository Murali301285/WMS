# Chinergy WMS — Feature Gap Analysis & Suggestions
Benchmarked against current WMS/3PL industry feature checklists (June 2026). Current wireframe already covers: masters, ASN→GRN→putaway, live inventory with lots/HUs, internal movement, break bulk, kitting/BOM, sales orders, picking/packing/dispatch, delivery challan, POD, 3PL billing engine, analytics/reports/expiry, multi-channel alerts, customer portal, RBAC/security settings, handheld views, AI chat.

---

## 1. Missed — high priority (industry-standard, should be in V1/V2)

| # | Feature | What it is / why it matters |
|---|---------|------------------------------|
| 1 | **Returns / RMA management** | Inward returns with RMA number, reason codes, quarantine bin, inspect → restock / scrap / return-to-customer, de-kit support. 3PLs are judged on this; also feeds billing (return handling fee). |
| 2 | **Cycle counting & stock adjustment** | Scheduled ABC cycle counts, blind count on handheld, variance report, maker-checker approval for adjustments. Essential for client audits — currently only a button placeholder. |
| 3 | **Purchase orders / replenishment** | PO module (supplier, expected qty, link to ASN/GRN) plus min/max reorder automation — we show "suggested PO qty" but have no PO object. |
| 4 | **Quality control & holds** | QC status on GRN (sampling, accept/reject), inventory hold/release states (Damaged, QC-Hold, Quarantine, Blocked) beyond Empty/Partial/Full. |
| 5 | **Pick-face replenishment** | Auto task to refill forward-pick bins from bulk/reserve when below trigger — standard putaway/picking companion. |
| 6 | **Wave / batch / zone picking** | We generate single-order pick lists with a wave dropdown; real wave planning (group by carrier cut-off, zone split, batch pick with sort wall) is a core WMS capability. |
| 7 | **Carrier management & shipping labels** | Carrier rate comparison, label printing (courier API), manifest generation, AWB tracking sync — today transporter is a free text/dropdown. |
| 8 | **Dock & yard management** | Dock appointment scheduling, vehicle queue, yard slot tracking — we capture gate entry only. |
| 9 | **Labor / task management** | Unified task queue (putaway, pick, count, replenish) with auto-assignment, priorities, and productivity KPIs per operator (picks/hr, accuracy). |
| 10 | **Serial number capture flows** | Tracking type "Serial" exists in the item master, but inbound/outbound scan flows for serials (and warranty linkage) are not wireframed. |

## 2. Missed — valuable for the 3PL model (V2/V3)

| # | Feature | Notes |
|---|---------|-------|
| 11 | Contract & SLA management | Per-customer contracts: storage commitments, SLA targets (dock-to-stock hours, order cut-off), penalty/discount rules feeding billing. |
| 12 | Client-configurable workflows | Per-customer toggles: QC required?, FEFO vs FIFO, label format, packing rules — "configuration not code". |
| 13 | Cubic/volumetric storage billing | Bill by bin type, pallet position, or m³ occupied (we bill flat per pallet/day). |
| 14 | Order ingestion / EDI & e-commerce sync | Auto-pull orders from Shopify/Amazon/Flipkart APIs or EDI 940/945 for enterprise clients (Integrations tab exists; flows don't). |
| 15 | Document management | Attach & retrieve BOL, invoices, COA, customs docs per shipment; auto-generate GST e-invoice (IRN/QR). |
| 16 | Multi-UoM conversions & catch weight | EA↔CTN↔pallet conversion factors per SKU; catch-weight for food clients like Sunrise. |
| 17 | Customer portal self-service v2 | Client-raised ASNs/orders exist; add report downloads, dispute/ticket raising, billing visibility, user management by the client admin. |
| 18 | Stock aging & FEFO dashboards per client | Aging buckets (0-30/31-60/61-90/90+) with auto email of slow-moving stock to clients. |

## 3. Suggested differentiators (good-to-have, V3+)

| # | Feature | Notes |
|---|---------|-------|
| 19 | AI demand forecasting & reorder suggestions | Fits your planned Groq integration — forecast per SKU, suggest PO qty and slotting. |
| 20 | Pick-path & slotting optimization | Rule/heuristic route sequencing; periodic re-slotting suggestions from velocity data. |
| 21 | Automation readiness | API hooks for conveyors/AMR/AS-RS and put-walls — "API-first, event-driven" is the 2026 architecture norm. |
| 22 | Voice / wearable picking | Hands-free confirmation for high-volume zones. |
| 23 | IoT cold-chain monitoring | Temperature/humidity sensors per zone with alert thresholds — relevant for pharma client XYZ Medical. |
| 24 | 2D/3D warehouse map | Visual bin map with heat-map occupancy; click a bin → contents (extends the Locations & Bins cards). |
| 25 | Driver mobile app with geofenced POD | Auto status at geofence entry, photo+signature POD (extends the Delivery module). |
| 26 | Anomaly detection | Flag unusual shrinkage, scan-skips, or billing outliers from the ledger. |
| 27 | Sustainability metrics | CO₂ per shipment, packaging waste — increasingly requested in client RFPs. |
| 28 | Offline-first handheld mode | Queue scans locally when Wi-Fi drops; sync with idempotency keys (matches PLAN.md's idempotent scan APIs). |

## 4. Suggested priority

- **Add to V1 wireframes now:** Returns/RMA, Cycle count, PO/Replenishment, QC holds (they affect the DB schema).
- **V2:** Wave picking, carrier labels, labor tasks, dock scheduling, SLA/contracts, document mgmt, e-commerce sync.
- **V3:** AI forecasting, slotting optimization, IoT, 3D map, driver app, automation hooks.

---
Sources: [ExploreWMS modules checklist](https://www.explorewms.com/complete-wms-modules-and-features-checklist.html) · [Hopstack WMS guide](https://www.hopstack.io/guides/warehouse-management-systems-wms) · [Logic ERP WMS 2026 guide](https://www.logicerp.com/blog/warehouse-management-system-complete-guide-to-meaning-types-features-benefits-implementation-2026/) · [Deposco 3PL WMS guide](https://deposco.com/blog/3pl-wms-software/) · [Packem 3PL WMS](https://packemwms.com/3pl-warehouse-management-software/) · [Cadre Tech 3PL guide](https://www.cadretech.com/3pl-warehouse-management-software-guide-2/) · [Finale 3PL WMS](https://www.finaleinventory.com/warehouse-management-system-software/3pl-warehouse-management-system) · [TechAvidus WMS modules](https://www.techavidus.com/blogs/warehouse-management-system-modules)
