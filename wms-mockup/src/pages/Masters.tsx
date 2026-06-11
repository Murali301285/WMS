import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  PageHead, DataTable, Tabs, CField, Field, Modal, MockNote, Badge,
  DynamicFields, AddressBlock, FileUpload, ContactHours, PhotoGallery, NamedDocs,
} from '../components'
import { ExcelTools, TxnHistoryModal, TxnTab } from '../masterTools'

const tabKeys: Record<string, string> = {
  items: 'Items', customers: 'Customers',
  locations: 'Locations & Bins', companies: 'Companies / Group', billing: 'Billing & Rates', taxuom: 'Tax & UoM',
}

/* ── seeds ── */
const seedItems = [
  { sku: 'ABC001', name: 'Mobile Charger 20W', brand: 'VoltX', ean: '8901234567890', category: 'Finished goods', hsn: '8504', uom: 'EA', tracking: 'Lot-Batch', sales: 449, stock: 1180, moq: 500, maxLimit: 5000, active: 'Active' },
  { sku: 'ABC002', name: 'USB Cable Type-C 1m', brand: 'VoltX', ean: '8901234567906', category: 'Finished goods', hsn: '8544', uom: 'EA', tracking: 'None', sales: 199, stock: 2350, moq: 800, maxLimit: 8000, active: 'Active' },
  { sku: 'ABC003', name: 'User Manual (Starter)', brand: '—', ean: '8901234567913', category: 'Packaging', hsn: '4901', uom: 'EA', tracking: 'None', sales: 0, stock: 800, moq: 1000, maxLimit: 10000, active: 'Active' },
  { sku: 'XYZ010', name: 'Surgical Gloves Box (100)', brand: 'MedSafe', ean: '8902223334441', category: 'Finished goods', hsn: '4015', uom: 'BOX', tracking: 'Lot-Batch', sales: 720, stock: 640, moq: 200, maxLimit: 2000, active: 'Active' },
  { sku: 'XYZ011', name: 'Paracetamol 500mg Strip', brand: 'CureWell', ean: '8902223334458', category: 'Finished goods', hsn: '3004', uom: 'STRIP', tracking: 'Lot-Batch', sales: 28, stock: 5200, moq: 2000, maxLimit: 5000, active: 'Active' },
  { sku: 'SRV001', name: 'Thermal Label Roll 4x6', brand: 'PrintPro', ean: '8909998887771', category: 'Spares', hsn: '4821', uom: 'ROLL', tracking: 'None', sales: 0, stock: 35, moq: 50, maxLimit: 500, active: 'Inactive' },
]
const seedCustomers = [
  { code: 'C001', name: 'ABC Electronics', gstin: '29ABCDE1234F1Z5', terms: 'Net 30', outstanding: '₹32,798', status: 'Active' },
  { code: 'C002', name: 'XYZ Medical', gstin: '27XYZAB5678G1Z3', terms: 'Net 15', outstanding: '₹51,691', status: 'Active' },
  { code: 'C003', name: 'Sunrise Foods', gstin: '33SUNRF9012H1Z8', terms: 'Net 45', outstanding: '₹15,930', status: 'Active' },
  { code: 'C004', name: 'Rahul Traders', gstin: '—', terms: 'Advance', outstanding: '₹0', status: 'On Hold' },
]
type Bin = { code: string; zone: string; rack: string; l: number; w: number; h: number; cap: number; occ: number; item: string }
type Loc = { id: number; name: string; company: string; type: string; details: string; address: string; coords?: string; bins: Bin[] }
const seedLocs: Loc[] = [
  { id: 1, name: 'WH01 — Bengaluru', company: 'Chinergy Logistics Pvt Ltd', type: 'Warehouse', details: '640 pallet + shelf bins, 2 docks', address: 'Plot 14, Bommasandra Industrial Area, Bengaluru 560099', bins: [
    { code: 'A01-01-01', zone: 'A', rack: 'A01', l: 120, w: 100, h: 140, cap: 100, occ: 100, item: 'ABC001' },
    { code: 'A01-01-02', zone: 'A', rack: 'A01', l: 120, w: 100, h: 140, cap: 150, occ: 150, item: 'ABC002' },
    { code: 'A01-02-01', zone: 'A', rack: 'A01', l: 120, w: 100, h: 140, cap: 100, occ: 0, item: '—' },
    { code: 'B01-01-01', zone: 'B', rack: 'B01', l: 90, w: 60, h: 45, cap: 500, occ: 320, item: 'XYZ011' },
    { code: 'B02-03-04', zone: 'B', rack: 'B02', l: 90, w: 60, h: 45, cap: 200, occ: 60, item: 'SUN005' },
  ]},
  { id: 2, name: 'WH02 — Chennai', company: 'Chinergy Logistics Pvt Ltd', type: 'Distribution', details: 'Planned — fit-out in progress', address: 'Madhavaram, Chennai 600060', bins: [] },
  { id: 3, name: 'Kitting Unit — Hosur', company: 'Chinergy Supply Chain LLP', type: 'Manufacturing', details: 'VAS / kitting & co-packing', address: 'SIPCOT Phase 1, Hosur 635126', bins: [
    { code: 'K-STG-01', zone: 'K', rack: 'STG', l: 200, w: 120, h: 180, cap: 50, occ: 50, item: 'KIT001' },
  ]},
]
const seedCompanies = [
  { name: 'Chinergy Logistics Pvt Ltd', gstin: '29CHNRG1234A1Z9', state: 'Karnataka', prefix: 'CL/INV/26-27/', status: 'Active' },
  { name: 'Chinergy Supply Chain LLP', gstin: '33CHNSC5678B1Z3', state: 'Tamil Nadu', prefix: 'CS/INV/26-27/', status: 'Active' },
]
const seedTaxes = [
  { name: 'GST 5%', rate: 5, type: 'CGST+SGST' },
  { name: 'GST 12%', rate: 12, type: 'CGST+SGST' },
  { name: 'GST 18%', rate: 18, type: 'CGST+SGST' },
  { name: 'IGST 18%', rate: 18, type: 'IGST' },
]
const seedUoms = [
  { name: 'Each', symbol: 'EA', dec: 0 },
  { name: 'Carton', symbol: 'CTN', dec: 0 },
  { name: 'Box', symbol: 'BOX', dec: 0 },
  { name: 'Kilogram', symbol: 'KG', dec: 3 },
  { name: 'Litre', symbol: 'L', dec: 2 },
]
const seedSeries = [
  { company: 'Chinergy Logistics Pvt Ltd', doc: 'Invoice', prefix: 'CL/INV/26-27/', next: 483 },
  { company: 'Chinergy Logistics Pvt Ltd', doc: 'Delivery Challan', prefix: 'CL/DC/26-27/', next: 121 },
  { company: 'Chinergy Supply Chain LLP', doc: 'Invoice', prefix: 'CS/INV/26-27/', next: 88 },
]

const mockCoords = (addr: string) => {
  let h = 0
  for (const c of addr) h = (h * 31 + c.charCodeAt(0)) % 100000
  return `${(12.8 + (h % 1000) / 2500).toFixed(6)}, ${(77.5 + (Math.floor(h / 1000) % 1000) / 2500).toFixed(6)}`
}

const occPct = (b: Bin) => (b.cap ? Math.min(100, Math.round((b.occ / b.cap) * 100)) : 0)

const binStatus = (b: Bin) => (b.occ === 0 ? 'Empty' : b.occ >= b.cap ? 'Full' : 'Partial')
/* mock enrichment for the bin hover card — deterministic from bin code */
const BIN_ITEM_DET: Record<string, { name: string; desc: string; cust: string; price: number }> = {
  ABC001: { name: 'Mobile Charger 20W', desc: 'Finished goods · VoltX · HSN 8504', cust: 'C001 · ABC Electronics', price: 449 },
  ABC002: { name: 'USB Cable Type-C 1m', desc: 'Finished goods · VoltX · HSN 8544', cust: 'C001 · ABC Electronics', price: 199 },
  XYZ011: { name: 'Paracetamol 500mg Strip', desc: 'Finished goods · CureWell · Lot-Batch (FEFO)', cust: 'C002 · XYZ Medical', price: 28 },
  SUN005: { name: 'Masala Mix 500g Pouch', desc: 'Finished goods · Sunrise · Lot-Batch', cust: 'C003 · Sunrise Foods', price: 85 },
  KIT001: { name: 'Starter Kit (Charger+Cable+Manual)', desc: 'Kitted SKU · BOM of 3 components', cust: 'C001 · ABC Electronics', price: 699 },
}
const binDetail = (b: Bin) => {
  const d = BIN_ITEM_DET[b.item]
  let h = 0; for (const c of b.code) h = (h * 31 + c.charCodeAt(0)) % 100000
  const age = b.occ === 0 ? 0 : 3 + (h % 42)
  const last = new Date(Date.now() - age * 86400000)
  const lastStr = last.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  return {
    item: d ? `${b.item} · ${d.name}` : '— (empty)',
    desc: d ? d.desc : 'No stock in this bin',
    cust: d ? d.cust : '—',
    value: d ? '₹' + (b.occ * d.price).toLocaleString('en-IN') : '₹0',
    last: d ? `GRN00${40 + (h % 9)} · ${lastStr}` : '—',
    age: d ? `${age} days` : '—',
  }
}
const vol = (l: number, w: number, h: number) => (l * w * h) / 1e6

/* ── shared transaction mock rows ('date' drives the From/To filter) ── */
const itemInward = [
  { date: '2026-06-08', when: '08 Jun 2026, 11:25 AM', mode: 'Truck · ASN0004 (GRN0040)', qty: 200, docs: 'GRN0040.pdf · supplier-invoice.pdf', photos: '2 photos', qc: 'Passed · 08 Jun', bin: 'WH01-A01-01-01 (Zone A)', remarks: '—', warranty: '12 mo', expiry: '—' },
  { date: '2026-06-02', when: '02 Jun 2026, 08:45 AM', mode: 'Tempo · customer drop', qty: 520, docs: 'GRN0041.pdf', photos: '1 photo', qc: 'Passed · 02 Jun', bin: 'WH01-B02-03-04 (Zone B)', remarks: 'Lot F260102', warranty: '—', expiry: '2027-06-01' },
  { date: '2026-05-26', when: '26 May 2026, 10:25 AM', mode: 'Truck · ASN0003', qty: 1050, docs: 'GRN0038.pdf · packing-list.pdf', photos: '3 photos', qc: 'Sampling waived', bin: 'WH01-A01-01-02', remarks: 'Part-shipment 2/2', warranty: '12 mo', expiry: '—' },
]
const itemOutward = [
  { date: '2026-06-04', placed: '04 Jun 2026', qty: 120, address: 'Flipkart FC, Hoskote, KA 562114', transport: 'SafeXpress · Road', bill: '₹63,597', invoice: 'INV-26-0098', photos: '1 photo', payment: 'Net 30 (credit)', status: 'Delivered', delivered: '09 Jun · recd. S. Kumar · POD ✓' },
  { date: '2026-06-09', placed: '09 Jun 2026', qty: 50, address: 'Amazon FC, Bidadi, KA', transport: 'BlueDart · Surface', bill: '₹26,432', invoice: 'INV-26-0101', photos: '—', payment: 'Advance (UPI)', status: 'In Transit', delivered: '—' },
  { date: '2026-06-10', placed: '10 Jun 2026', qty: 80, address: 'Croma DC, Chennai, TN', transport: 'Delhivery · Road', bill: '₹42,290', invoice: 'Draft', photos: '—', payment: 'Net 15 (credit)', status: 'Ready to Ship', delivered: '—' },
  { date: '2026-05-28', placed: '28 May 2026', qty: 300, address: 'More Megastore, Chennai', transport: 'Own vehicle', bill: '₹52,920', invoice: 'INV-26-0092', photos: '2 photos', payment: 'Net 30 (credit)', status: 'Delivered', delivered: '30 May · recd. gate office · POD ✓' },
]
const inwardCols = [
  { key: 'when', label: 'Received (date & time)' }, { key: 'mode', label: 'Mode of receipt' },
  { key: 'qty', label: 'Qty', num: true }, { key: 'docs', label: 'Documents', files: true },
  { key: 'photos', label: 'Photos', files: true }, { key: 'qc', label: 'QC on' },
  { key: 'bin', label: 'Bin details', mono: true }, { key: 'remarks', label: 'Remarks' },
  { key: 'warranty', label: 'Warranty' }, { key: 'expiry', label: 'Expiry' },
]
const outwardCols = [
  { key: 'placed', label: 'Order placed on' }, { key: 'qty', label: 'Qty', num: true },
  { key: 'address', label: 'Ship-to address' }, { key: 'transport', label: 'Mode of transport' },
  { key: 'bill', label: 'Total bill', num: true }, { key: 'invoice', label: 'Invoice', mono: true },
  { key: 'photos', label: 'Photos', files: true }, { key: 'payment', label: 'Payment mode' },
  { key: 'status', label: 'Current status', badge: true }, { key: 'delivered', label: 'Delivered details' },
]

export default function Masters() {
  const [params] = useSearchParams()
  const [tab, setTab] = useState('Items')
  useEffect(() => {
    const k = params.get('tab')
    if (k && tabKeys[k]) setTab(tabKeys[k])
  }, [params])
  return (
    <>
      <PageHead title="Masters" sub="Items, customers, locations & bins, group companies, billing & rate cards, tax & UoM" />
      <Tabs tabs={Object.values(tabKeys)} active={tab} onChange={setTab} />
      {tab === 'Items' && <ItemsTab />}
      {tab === 'Customers' && <CustomersTab />}
      {tab === 'Locations & Bins' && <LocationsTab />}
      {tab === 'Companies / Group' && <CompaniesTab />}
      {tab === 'Billing & Rates' && <BillingTab />}
      {tab === 'Tax & UoM' && <TaxUomTab />}
    </>
  )
}

/* ── Items ── */
function ItemsTab() {
  const [items, setItems] = useState(seedItems)
  const [show, setShow] = useState(false)
  const [txnFor, setTxnFor] = useState<string | null>(null)
  const blank = { sku: '', name: '', brand: '', ean: '', category: 'Finished goods', hsn: '', uom: 'EA', tracking: 'None', sales: '', moq: '', maxLimit: '', active: 'Active' }
  const [f, setF] = useState(blank)
  const set = (k: string) => (v: string) => setF(s => ({ ...s, [k]: v }))
  const save = () => {
    if (!f.sku || !f.name) return alert('SKU code and Item name are required')
    if (items.some(i => i.sku === f.sku)) return alert('SKU code must be unique')
    setItems(list => [...list, { ...f, sales: +f.sales || 0, moq: +f.moq || 0, maxLimit: +f.maxLimit || 0, stock: 0 }])
    setShow(false); setF(blank)
  }
  const importRows = (rows: Record<string, any>[]) => {
    let ok = 0, skip = 0
    rows.forEach(r => {
      const sku = String(r['SKU code'] ?? '').trim()
      if (!sku || !r['Item name'] || items.some(i => i.sku === sku)) { skip++; return }
      setItems(list => [...list, {
        sku, name: String(r['Item name']), brand: String(r['Brand'] ?? '—'), ean: String(r['Barcode/EAN'] ?? ''),
        category: String(r['Category'] ?? 'Finished goods'), hsn: String(r['HSN'] ?? ''), uom: String(r['UoM'] ?? 'EA'),
        tracking: String(r['Tracking'] ?? 'None'), sales: +r['Sales price'] || 0,
        moq: +r['MOQ'] || 0, maxLimit: +r['Max limit'] || 0, stock: 0, active: 'Active',
      }])
      ok++
    })
    alert(`Import complete — ${ok} item(s) added, ${skip} skipped (missing SKU/name or duplicate).`)
  }
  const fromPdf = (file: string) => {
    setF({ ...blank, sku: 'NEW-PDF-01', name: 'Extracted from ' + file, brand: 'Detected by AI', ean: '8900000000000', hsn: '8504', moq: '100', maxLimit: '1000', sales: '299' })
    setShow(true)
  }
  const rows = items.map(i => ({ ...i, status: i.stock < i.moq ? 'Low' : i.stock > i.maxLimit ? 'Over' : 'OK' }))
  return (
    <>
      <div className="toolbar">
        <button className="btn primary" onClick={() => setShow(true)}>+ New item</button>
        <span style={{ flex: 1 }} />
        <ExcelTools
          entity="Items"
          headers={['SKU code', 'Item name', 'Brand', 'Barcode/EAN', 'Category', 'HSN', 'UoM', 'Tracking', 'Sales price', 'MOQ', 'Max limit']}
          sample={[['ABC004', 'Wall Adapter 30W', 'VoltX', '8901234567920', 'Finished goods', '8504', 'EA', 'Lot-Batch', 549, 200, 3000]]}
          onRows={importRows}
          onPdf={fromPdf}
        />
      </div>
      <DataTable
        exportName="items"
        cols={[
          { key: 'sku', label: 'SKU', mono: true }, { key: 'name', label: 'Item name' },
          { key: 'category', label: 'Category' }, { key: 'uom', label: 'UoM' },
          { key: 'tracking', label: 'Tracking' }, { key: 'stock', label: 'In stock', num: true },
          { key: 'moq', label: 'MOQ', num: true }, { key: 'maxLimit', label: 'Max limit', num: true },
          { key: 'status', label: 'Status', badge: true }, { key: 'active', label: 'Active', toggle: true },
        ]}
        rows={rows}
        actions={{
          custom: [{ icon: '⇄', title: 'View Transactions' }],
          onAction: (a, row) => { if (a === 'View Transactions') setTxnFor(String(row.sku)) },
          onToggle: row => setItems(list => list.map(i => (i.sku === row.sku ? { ...i, active: i.active === 'Active' ? 'Inactive' : 'Active' } : i))),
        }}
      />

      {txnFor && (
        <TxnHistoryModal
          title={`Transactions · ${txnFor}`}
          onClose={() => setTxnFor(null)}
          tabs={[
            { label: 'Inward', cols: inwardCols, rows: itemInward },
            { label: 'Outward', cols: outwardCols, rows: itemOutward },
          ]}
        />
      )}

      {show && (
        <Modal title="New item" onClose={() => setShow(false)} wide>
          <div className="form-grid">
            <CField label="SKU code (unique)" value={f.sku} onChange={set('sku')} placeholder="ABC004" />
            <CField label="Item name" value={f.name} onChange={set('name')} />
            <CField label="Brand" value={f.brand} onChange={set('brand')} />
            <CField label="Barcode / EAN" value={f.ean} onChange={set('ean')} />
            <CField label="Category" value={f.category} onChange={set('category')} options={['Finished goods', 'Raw material', 'Packaging', 'Spares']} />
            <CField label="HSN / SAC code" value={f.hsn} onChange={set('hsn')} />
            <CField label="Unit of Measure" value={f.uom} onChange={set('uom')} options={['EA', 'CTN', 'BOX', 'BAG', 'STRIP', 'KG', 'L', 'ROLL']} />
            <CField label="Tracking type" value={f.tracking} onChange={set('tracking')} options={['None', 'Lot-Batch', 'Serial number']} />
            <CField label="Sales price (₹)" value={f.sales} onChange={set('sales')} type="number" />
            <CField label="MOQ (minimum order qty)" value={f.moq} onChange={set('moq')} type="number" />
            <CField label="Max limit (storage cap)" value={f.maxLimit} onChange={set('maxLimit')} type="number" />
            <CField label="Status" value={f.active} onChange={set('active')} options={['Active', 'Inactive']} />
            <FileUpload label="Item photo" />
          </div>
          <DynamicFields />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={save}>Save item</button>
            <button className="btn" onClick={() => setShow(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </>
  )
}

/* billing-rate cell: maps customer -> active rate card from the Billing & Rates master */
const activeCardFor = (code: string) => seedRateCards.find(c => c.customer.startsWith(code) && c.status === 'Active')
function RateCell({ code }: { code: string }) {
  const card = activeCardFor(code)
  const [tp, setTp] = useState<{ x: number; y: number } | null>(null)
  if (!card) return null
  const rows: [string, string][] = [
    ['Validity', `${card.from} → ${card.to}`],
    ['Storage', `₹${card.storage} / ${card.storageBasis.replace('Per ', '').toLowerCase()}`],
    ['Receiving', `₹${card.recvCtn} / carton`],
    ['Dispatch', `₹${card.dispCtn} / carton`],
    ['Kitting', `₹${card.kit} / kit`],
    ['Break bulk', `₹${card.bb} / carton`],
    ['Labelling', `₹${card.label} / label`],
    ['Shrink wrap', `₹${card.wrap} / pallet`],
    ['Returns', `₹${card.rma} / carton`],
    ['Documentation', `₹${card.doc} / document`],
    ['Min monthly', '₹' + card.minMonthly.toLocaleString('en-IN')],
    ['GST', card.gst + '%'],
  ]
  return (
    <>
      <span className="rate-chip"
        onMouseEnter={e => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); setTp({ x: Math.min(Math.max(r.left + r.width / 2, 160), window.innerWidth - 160), y: r.top }) }}
        onMouseLeave={() => setTp(null)}>
        ₹{card.storage}/pallet/day
      </span>
      {tp && (
        <div className="wm-tip" style={{ left: tp.x, top: tp.y, width: 300 }}>
          <div className="wm-tip-h"><span className="mono">{card.id}</span><Badge>{card.status}</Badge></div>
          {rows.map(([k, v]) => <div key={k} className="wm-tip-row"><span>{k}</span><b>{v}</b></div>)}
        </div>
      )}
    </>
  )
}

/* ── Customers ── */
function CustomersTab() {
  const [list, setList] = useState(seedCustomers)
  const [show, setShow] = useState(false)
  const [txnFor, setTxnFor] = useState<string | null>(null)
  const [f, setF] = useState({ code: '', name: '', gstin: '', terms: 'Net 30' })
  const set = (k: string) => (v: string) => setF(s => ({ ...s, [k]: v }))
  const save = () => {
    if (!f.code || !f.name) return alert('Customer code and name are required')
    setList(l => [...l, { ...f, outstanding: '₹0', status: 'Active' }])
    setShow(false); setF({ code: '', name: '', gstin: '', terms: 'Net 30' })
  }
  const importRows = (rows: Record<string, any>[]) => {
    let ok = 0, skip = 0
    rows.forEach(r => {
      const code = String(r['Customer code'] ?? '').trim()
      if (!code || !r['Name'] || list.some(c => c.code === code)) { skip++; return }
      setList(l => [...l, { code, name: String(r['Name']), gstin: String(r['GSTIN'] ?? '—'), terms: String(r['Credit terms'] ?? 'Net 30'), outstanding: '₹0', status: 'Active' }])
      ok++
    })
    alert(`Import complete — ${ok} customer(s) added, ${skip} skipped.`)
  }
  const custInward: TxnTab = {
    label: 'Inward (stock received)',
    cols: [
      { key: 'when', label: 'Received on' }, { key: 'grn', label: 'GRN', mono: true },
      { key: 'item', label: 'Item', mono: true }, { key: 'qty', label: 'Qty', num: true },
      { key: 'mode', label: 'Mode of receipt' }, { key: 'docs', label: 'Documents', files: true },
      { key: 'qc', label: 'QC' }, { key: 'remarks', label: 'Remarks' },
    ],
    rows: [
      { date: '2026-06-08', when: '08 Jun 2026, 10:18 AM', grn: 'GRN0040', item: 'ABC001', qty: 800, mode: 'Truck · ASN0004', docs: 'GRN0040.pdf', qc: 'Passed', remarks: '—' },
      { date: '2026-06-08', when: '08 Jun 2026, 10:40 AM', grn: 'GRN0040', item: 'ABC002', qty: 700, mode: 'Truck · ASN0004', docs: 'GRN0040.pdf', qc: 'Passed', remarks: '—' },
      { date: '2026-05-26', when: '26 May 2026, 10:25 AM', grn: 'GRN0038', item: 'ABC002', qty: 2000, mode: 'Truck · ASN0003', docs: 'GRN0038.pdf · pl.pdf', qc: 'Waived', remarks: 'Part 2/2' },
    ],
  }
  const custOutward: TxnTab = { label: 'Outward (orders)', cols: outwardCols, rows: itemOutward }
  return (
    <>
      <div className="toolbar">
        <button className="btn primary" onClick={() => setShow(true)}>+ New customer</button>
        <span style={{ flex: 1 }} />
        <ExcelTools
          entity="Customers"
          headers={['Customer code', 'Name', 'GSTIN', 'Credit terms', 'Contact person', 'Email', 'Phone', 'Billing address', 'Shipping address']}
          sample={[['C005', 'Metro Wholesale', '29METRO1234A1Z1', 'Net 30', 'Anil S', 'anil@metro.in', '+91 98000 11122', '12 MG Road, Bengaluru 560001', 'Same as billing']]}
          onRows={importRows}
          onPdf={file => { setF({ code: 'C00X', name: 'Extracted from ' + file, gstin: '29AIPDF0000A1Z0', terms: 'Net 30' }); setShow(true) }}
        />
      </div>
      <DataTable
        exportName="customers"
        cols={[
          { key: 'code', label: 'Code', mono: true }, { key: 'name', label: 'Name' },
          { key: 'gstin', label: 'GSTIN', mono: true }, { key: 'terms', label: 'Credit terms' },
          { key: 'rate', label: 'Billing rate', render: r => <RateCell code={String(r.code)} /> },
          { key: 'outstanding', label: 'Outstanding', num: true }, { key: 'status', label: 'Status', badge: true },
        ]}
        rows={list.map(c => ({ ...c, rate: activeCardFor(c.code) ? `₹${activeCardFor(c.code)!.storage}/pallet/day` : '' }))}
        actions={{
          custom: [{ icon: '⇄', title: 'View Transactions' }],
          onAction: (a, row) => { if (a === 'View Transactions') setTxnFor(`${row.code} · ${row.name}`) },
        }}
      />
      {txnFor && <TxnHistoryModal title={`Transactions · ${txnFor}`} onClose={() => setTxnFor(null)} tabs={[custInward, custOutward]} />}
      {show && (
        <Modal title="New customer" onClose={() => setShow(false)} wide>
          <div className="form-grid">
            <CField label="Customer code" value={f.code} onChange={set('code')} placeholder="C005" />
            <CField label="Name" value={f.name} onChange={set('name')} />
            <CField label="GSTIN" value={f.gstin} onChange={set('gstin')} />
            <CField label="Credit terms" value={f.terms} onChange={set('terms')} options={['Net 15', 'Net 30', 'Net 45', 'Advance']} />
            <FileUpload label="Logo" />
          </div>
          <ContactHours />
          <AddressBlock />
          <div className="field" style={{ margin: '12px 0' }}>
            <label>Remarks</label>
            <textarea rows={2} placeholder="Notes about this customer…" />
          </div>
          <NamedDocs max={10} />
          <DynamicFields />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={save}>Save customer</button>
            <button className="btn" onClick={() => setShow(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </>
  )
}

/* ── Locations & Bins ── */
function LocationsTab() {
  const [locs, setLocs] = useState(seedLocs)
  const [tip, setTip] = useState<{ b: Bin; x: number; y: number } | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [nl, setNl] = useState({ name: '', company: 'Chinergy Logistics Pvt Ltd', type: 'Warehouse', details: '', address: '' })
  const [showMap, setShowMap] = useState(false)
  const [geo, setGeo] = useState<string | null>(null) // user's current location (fallback pin)
  const mapQuery = nl.address.trim() || geo || ''
  const openMap = () => {
    if (showMap) return setShowMap(false)
    if (nl.address.trim() || geo) return setShowMap(true)
    // no address yet → default the pin to the user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => { setGeo(`${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`); setShowMap(true) },
        () => { setGeo('12.971600,77.594600'); setShowMap(true) }, // permission denied → Bengaluru default
        { timeout: 6000 },
      )
    } else { setGeo('12.971600,77.594600'); setShowMap(true) }
  }
  const setL = (k: string) => (v: string) => setNl(s2 => ({ ...s2, [k]: v }))
  const saveLoc = () => {
    if (!nl.name || !nl.address) return alert('Location name and address are required')
    setLocs(ls => [...ls, { id: Date.now(), name: nl.name, company: nl.company, type: nl.type, details: nl.details || '—', address: nl.address, coords: nl.address.trim() ? mockCoords(nl.address) : geo ?? undefined, bins: [] }])
    setShowNew(false); setShowMap(false); setNl({ name: '', company: 'Chinergy Logistics Pvt Ltd', type: 'Warehouse', details: '', address: '' })
  }
  const [mapLoc, setMapLoc] = useState<Loc | null>(null)
  const [binLoc, setBinLoc] = useState<Loc | null>(null)
  const [txnFor, setTxnFor] = useState<string | null>(null)
  const [nb, setNb] = useState({ code: '', zone: '', rack: '', l: '', w: '', h: '', cap: '' })
  const setB = (k: string) => (v: string) => setNb(s => ({ ...s, [k]: v }))
  const liveVol = vol(+nb.l || 0, +nb.w || 0, +nb.h || 0)
  const addBin = () => {
    if (!binLoc || !nb.code) return alert('Bin code is required')
    const bin: Bin = { code: nb.code, zone: nb.zone, rack: nb.rack, l: +nb.l || 0, w: +nb.w || 0, h: +nb.h || 0, cap: +nb.cap || 0, occ: 0, item: '—' }
    setLocs(ls => ls.map(L => (L.id === binLoc.id ? { ...L, bins: [...L.bins, bin] } : L)))
    setBinLoc(L => (L ? { ...L, bins: [...L.bins, bin] } : L))
    setNb({ code: '', zone: '', rack: '', l: '', w: '', h: '', cap: '' })
  }
  const importBins = (rows: Record<string, any>[]) => {
    let ok = 0, skip = 0
    rows.forEach(r => {
      const code = String(r['Bin code'] ?? '').trim()
      if (!code) { skip++; return }
      const bin: Bin = { code, zone: String(r['Zone'] ?? ''), rack: String(r['Rack'] ?? ''), l: +r['Length (cm)'] || 0, w: +r['Width (cm)'] || 0, h: +r['Height (cm)'] || 0, cap: +r['Capacity'] || 0, occ: 0, item: '—' }
      setLocs(ls => ls.map(L => (L.id === 1 ? { ...L, bins: [...L.bins, bin] } : L)))
      ok++
    })
    alert(`Import complete — ${ok} bin(s) added to WH01, ${skip} skipped.`)
  }
  const locTxns: TxnTab[] = [
    {
      label: 'Inward (putaways)',
      cols: [
        { key: 'when', label: 'Date & time' }, { key: 'hu', label: 'HU', mono: true },
        { key: 'sku', label: 'SKU', mono: true }, { key: 'qty', label: 'Qty', num: true },
        { key: 'from', label: 'From' }, { key: 'by', label: 'By' },
      ],
      rows: [
        { date: '2026-06-09', when: '09 Jun 2026, 04:12 PM', hu: 'HU000015', sku: 'SUN005', qty: 200, from: 'Receiving Dock', by: 'Operator 2' },
        { date: '2026-06-08', when: '08 Jun 2026, 11:40 AM', hu: 'HU000014', sku: 'ABC003', qty: 90, from: 'Receiving Dock', by: 'Operator 1' },
        { date: '2026-05-26', when: '26 May 2026, 12:05 PM', hu: 'HU000002', sku: 'ABC002', qty: 150, from: 'Receiving Dock', by: 'Operator 3' },
      ],
    },
    {
      label: 'Outward (picks & moves)',
      cols: [
        { key: 'when', label: 'Date & time' }, { key: 'ref', label: 'Pick list / Move', mono: true },
        { key: 'sku', label: 'SKU', mono: true }, { key: 'qty', label: 'Qty', num: true },
        { key: 'to', label: 'To' }, { key: 'by', label: 'By' },
      ],
      rows: [
        { date: '2026-06-10', when: '10 Jun 2026, 09:42 AM', ref: 'MV0091', sku: 'ABC002', qty: 150, to: 'WH01-A01-02-01', by: 'Operator 1' },
        { date: '2026-06-09', when: '09 Jun 2026, 02:30 PM', ref: 'PL0032', sku: 'ABC001', qty: 200, to: 'Packing Stn', by: 'Operator 3' },
        { date: '2026-05-30', when: '30 May 2026, 10:00 AM', ref: 'PL0029', sku: 'XYZ011', qty: 500, to: 'Packing Stn', by: 'Operator 2' },
      ],
    },
  ]
  return (
    <>
      <div className="toolbar">
        <button className="btn primary" onClick={() => setShowNew(true)}>+ New location</button>
        <span className="muted" style={{ fontSize: 12.5 }}>Bulk-create bins for WH01 via Excel:</span>
        <span style={{ flex: 1 }} />
        <ExcelTools
          entity="Bins"
          headers={['Bin code', 'Zone', 'Rack', 'Length (cm)', 'Width (cm)', 'Height (cm)', 'Capacity']}
          sample={[['A02-01-01', 'A', 'A02', 120, 100, 140, 100]]}
          onRows={importBins}
        />
      </div>
      <div className="grid cols-3">
        {locs.map(L => (
          <div className="card" key={L.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <h3 style={{ marginBottom: 4 }}>{L.name}</h3>
              <Badge>{L.type === 'Distribution' ? 'On Hold' : 'Active'}</Badge>
            </div>
            <div className="muted" style={{ fontSize: 12.5 }}>{L.type} · {L.company}</div>
            <div style={{ fontSize: 12.5, margin: '8px 0' }}>📍 {L.address}</div>
            <div className="muted" style={{ fontSize: 12.5, marginBottom: 10 }}>{L.details} · <b style={{ color: 'var(--text)' }}>{L.bins.length} bins</b></div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn sm" onClick={() => setMapLoc(L)}>🗺 Map</button>
              <button className="btn sm" onClick={() => setTxnFor(L.name)}>⇄ Transactions</button>
              <button className="btn sm primary" onClick={() => setBinLoc(L)}>View bins</button>
            </div>
          </div>
        ))}
        <div className="card" onClick={() => setShowNew(true)}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 160, borderStyle: 'dashed', cursor: 'pointer', color: 'var(--primary)', gap: 6 }}>
          <span style={{ fontSize: 26, fontWeight: 700 }}>＋</span>
          <b style={{ fontSize: 13.5 }}>Add location</b>
          <span className="muted" style={{ fontSize: 12 }}>Warehouse, distribution, kitting…</span>
        </div>
      </div>

      {showNew && (
        <Modal title="New location" onClose={() => setShowNew(false)} wide>
          <div className="form-grid">
            <CField label="Location name *" value={nl.name} onChange={setL('name')} placeholder="WH03 — Hyderabad" />
            <CField label="Company *" value={nl.company} onChange={setL('company')}
              options={['Chinergy Logistics Pvt Ltd', 'Chinergy Supply Chain LLP']} />
            <CField label="Type *" value={nl.type} onChange={setL('type')}
              options={['Warehouse', 'Distribution', 'Manufacturing', 'Job-work / Service', 'Retail store']} />
            <CField label="Details" value={nl.details} onChange={setL('details')} placeholder="e.g. 300 pallet bins, 1 dock" />
          </div>
          <div className="field" style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
              <label style={{ margin: 0 }}>Address *</label>
              <span style={{ flex: 1 }} />
              <button className="btn sm" onClick={openMap}>
                🗺 {showMap ? 'Hide map' : 'Mark it in Map'}
              </button>
            </div>
            <textarea rows={2} value={nl.address} onChange={e => setNl(s2 => ({ ...s2, address: e.target.value }))}
              placeholder="Plot / street, area, city, PIN — the map pin follows this address" />
          </div>
          {showMap && mapQuery && (
            <div style={{ marginTop: 10 }}>
              <iframe
                key={mapQuery}
                title="pick-map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`}
                style={{ width: '100%', height: 280, border: '1px solid var(--border)', borderRadius: 8 }}
              />
              <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                📍 {nl.address.trim() ? <>Lat / Long auto-detected from address: <b style={{ color: 'var(--text)' }}>{mockCoords(nl.address)}</b></> : <>Pinned at your current location: <b style={{ color: 'var(--text)' }}>{geo}</b> — type the address or drag the pin to adjust</>} (pin drag updates coordinates automatically via the Google Maps API in the live build).
              </div>
            </div>
          )}
          <ContactHours />
          <DynamicFields />
          <div className="blk" style={{ marginTop: 12 }}>
            <div className="blk-h">Warehouse photos</div>
            <PhotoGallery label="Upload warehouse photos" max={5} />
          </div>
          <NamedDocs max={10} />
          <div className="note" style={{ marginTop: 12 }}>After saving, open the card's "View bins" to add bins manually or use the Excel bulk upload.</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="btn primary" onClick={saveLoc}>Save location</button>
            <button className="btn" onClick={() => setShowNew(false)}>Cancel</button>
          </div>
        </Modal>
      )}

      <div className="card" style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
          <h3 style={{ margin: 0 }}>Warehouse map — zones, racks, bins & occupancy</h3>
          <span style={{ flex: 1 }} />
          <span className="wm-leg"><span className="wm-dot empty" /> Empty</span>
          <span className="wm-leg"><span className="wm-dot part" /> Partial</span>
          <span className="wm-leg"><span className="wm-dot full" /> Full</span>
        </div>
        <div className="wm-scroll">
        {locs.filter(L => L.bins.length > 0).map(L => {
          const totCap = L.bins.reduce((a, b) => a + b.cap, 0)
          const totOcc = L.bins.reduce((a, b) => a + b.occ, 0)
          const pct = totCap ? Math.round((totOcc / totCap) * 100) : 0
          const zones = [...new Set(L.bins.map(b => b.zone))]
          return (
            <div key={L.id} className="wm-loc">
              <div className="wm-loc-h">
                <b>{L.name}</b>
                <span className="muted" style={{ fontSize: 12 }}>{L.bins.length} bins</span>
                <span style={{ flex: 1 }} />
                <span className="muted" style={{ fontSize: 12 }}>occupancy</span>
                <span className="bar-track" style={{ width: 120 }}><span className="bar-fill" style={{ width: `${pct}%`, display: 'block' }} /></span>
                <b style={{ fontSize: 13 }}>{pct}%</b>
              </div>
              <div className="wm-zones">
                {zones.map(z => {
                  const zb = L.bins.filter(b => b.zone === z)
                  const racks = [...new Set(zb.map(b => b.rack))]
                  const zPct = Math.round((zb.reduce((a, b) => a + b.occ, 0) / Math.max(1, zb.reduce((a, b) => a + b.cap, 0))) * 100)
                  return (
                    <div key={z} className="wm-zone">
                      <div className="wm-zone-h">Zone {z} <span className="muted">· {zb.length} bins · {zPct}%</span></div>
                      <div className="wm-racks">
                        {racks.map(r => (
                          <div key={r} className="wm-rack">
                            <div className="wm-rack-h">{r}</div>
                            <div className="wm-bins">
                              {zb.filter(b => b.rack === r).map(b => (
                                <div key={b.code}
                                  className={`wm-bin ${b.occ === 0 ? 'empty' : occPct(b) >= 100 ? 'full' : ''}`}
                                  onMouseEnter={e => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); setTip({ b, x: Math.min(Math.max(r.left + r.width / 2, 150), window.innerWidth - 150), y: r.top }) }}
                                  onMouseLeave={() => setTip(null)}>
                                  <span className="wm-fill" style={{ height: `${occPct(b)}%` }} />
                                  <span className="wm-code">{b.code.split('-').pop()}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
        </div>
        <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>Hover any bin for item, customer, value & ageing. Fill level = occupied / capacity.</div>

        {tip && (() => { const d = binDetail(tip.b); const pc = occPct(tip.b); return (
          <div className="wm-tip" style={{ left: tip.x, top: tip.y }}>
            <div className="wm-tip-h">
              <span className="mono">{tip.b.code}</span>
              <Badge>{binStatus(tip.b)}</Badge>
            </div>
            <div className="wm-tip-row"><span>Item</span><b>{d.item}</b></div>
            <div className="wm-tip-row"><span>Description</span><span>{d.desc}</span></div>
            <div className="wm-tip-row"><span>Customer</span><b>{d.cust}</b></div>
            <div className="wm-tip-row"><span>Quantity</span><span>{tip.b.occ} / {tip.b.cap} ({pc}%)</span></div>
            <div className="wm-tip-row"><span>Stock value</span><b>{d.value}</b></div>
            <div className="wm-tip-row"><span>Last order</span><span>{d.last}</span></div>
            <div className="wm-tip-row"><span>Ageing</span><span>{d.age}</span></div>
            <div className="wm-tip-bar"><span style={{ width: `${pc}%` }} /></div>
          </div>
        ) })()}
      </div>

      {txnFor && <TxnHistoryModal title={`Transactions · ${txnFor}`} onClose={() => setTxnFor(null)} tabs={locTxns} />}
      {mapLoc && (
        <Modal title={`Map — ${mapLoc.name}`} onClose={() => setMapLoc(null)} wide>
          <iframe title="map" src={`https://maps.google.com/maps?q=${encodeURIComponent(mapLoc.coords ?? mapLoc.address)}&output=embed`}
            style={{ width: '100%', height: 380, border: 0, borderRadius: 8 }} />
        </Modal>
      )}
      {binLoc && (
        <Modal title={`Bins — ${binLoc.name}`} onClose={() => setBinLoc(null)} wide>
          <div className="table-wrap" style={{ marginBottom: 14 }}>
            <table>
              <thead>
                <tr><th>Bin code</th><th>Zone</th><th>Rack</th><th>Dims (L×W×H cm)</th><th className="num">Volume (m³)</th><th className="num">Capacity</th><th className="num">Occupied</th><th>Item</th><th>Status</th></tr>
              </thead>
              <tbody>
                {binLoc.bins.length === 0 && <tr><td colSpan={9} className="muted" style={{ textAlign: 'center' }}>No bins yet</td></tr>}
                {binLoc.bins.map(b => (
                  <tr key={b.code}>
                    <td className="mono">{b.code}</td><td>{b.zone}</td><td>{b.rack}</td>
                    <td>{b.l}×{b.w}×{b.h}</td><td className="num">{vol(b.l, b.w, b.h).toFixed(3)}</td>
                    <td className="num">{b.cap}</td><td className="num">{b.occ}</td><td className="mono">{b.item}</td>
                    <td><Badge>{binStatus(b)}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="blk">
            <div className="blk-h">＋ Add bin</div>
            <div className="form-grid">
              <CField label="Bin code" value={nb.code} onChange={setB('code')} placeholder="A02-01-01" />
              <CField label="Zone" value={nb.zone} onChange={setB('zone')} />
              <CField label="Rack" value={nb.rack} onChange={setB('rack')} />
              <CField label="Length (cm)" value={nb.l} onChange={setB('l')} type="number" />
              <CField label="Width (cm)" value={nb.w} onChange={setB('w')} type="number" />
              <CField label="Height (cm)" value={nb.h} onChange={setB('h')} type="number" />
              <CField label="Capacity (units)" value={nb.cap} onChange={setB('cap')} type="number" />
              <div className="field"><label>Volume (auto)</label><input value={`${liveVol.toFixed(3)} m³`} disabled /></div>
            </div>
            <div style={{ marginTop: 12 }}>
              <PhotoGallery label="Bin photos" max={5} />
            </div>
            <NamedDocs max={10} />
            <button className="btn primary sm" style={{ marginTop: 10 }} onClick={addBin}>Add bin</button>
          </div>
        </Modal>
      )}
    </>
  )
}

/* ── Companies / Group ── */
function CompaniesTab() {
  const [list, setList] = useState(seedCompanies)
  const [show, setShow] = useState(false)
  const [txnFor, setTxnFor] = useState<string | null>(null)
  const [f, setF] = useState({ name: '', gstin: '', state: '', prefix: '' })
  const set = (k: string) => (v: string) => setF(s => ({ ...s, [k]: v }))
  const save = () => {
    if (!f.name) return alert('Company name is required')
    setList(l => [...l, { ...f, status: 'Active' }])
    setShow(false); setF({ name: '', gstin: '', state: '', prefix: '' })
  }
  const importRows = (rows: Record<string, any>[]) => {
    let ok = 0, skip = 0
    rows.forEach(r => {
      const name = String(r['Company name'] ?? '').trim()
      if (!name || list.some(c => c.name === name)) { skip++; return }
      setList(l => [...l, { name, gstin: String(r['GSTIN'] ?? '—'), state: String(r['State'] ?? ''), prefix: String(r['Invoice prefix'] ?? ''), status: 'Active' }])
      ok++
    })
    alert(`Import complete — ${ok} company(ies) added, ${skip} skipped.`)
  }
  const compTabs: TxnTab[] = [
    {
      label: 'Invoices issued',
      cols: [
        { key: 'no', label: 'Invoice #', mono: true }, { key: 'when', label: 'Date' },
        { key: 'customer', label: 'Customer' }, { key: 'amount', label: 'Amount', num: true },
        { key: 'payment', label: 'Payment mode' }, { key: 'status', label: 'Status', badge: true },
      ],
      rows: [
        { date: '2026-06-09', no: 'CL/INV/26-27/0482', when: '09 Jun 2026', customer: 'ABC Electronics', amount: '₹2,14,500', payment: 'Net 30', status: 'Paid' },
        { date: '2026-06-05', no: 'CL/INV/26-27/0481', when: '05 Jun 2026', customer: 'XYZ Medical', amount: '₹88,200', payment: 'Net 15', status: 'Sent' },
        { date: '2026-05-31', no: 'CL/INV/26-27/0480', when: '31 May 2026', customer: 'Sunrise Foods', amount: '₹12,400', payment: 'Advance', status: 'Paid' },
      ],
    },
    {
      label: 'Delivery challans',
      cols: [
        { key: 'no', label: 'DC #', mono: true }, { key: 'when', label: 'Date' },
        { key: 'party', label: 'Party' }, { key: 'type', label: 'Type' },
        { key: 'vehicle', label: 'Vehicle', mono: true }, { key: 'status', label: 'Status', badge: true },
      ],
      rows: [
        { date: '2026-06-08', no: 'CL/DC/26-27/0120', when: '08 Jun 2026', party: 'ABC Electronics', type: 'Non-returnable', vehicle: 'KA01 AB 1234', status: 'Delivered' },
        { date: '2026-06-06', no: 'CL/DC/26-27/0119', when: '06 Jun 2026', party: 'Kitting Unit — Hosur', type: 'Returnable', vehicle: 'KA05 GH 3456', status: 'In Transit' },
        { date: '2026-05-28', no: 'CL/DC/26-27/0117', when: '28 May 2026', party: 'Sunrise Foods', type: 'Job work', vehicle: 'TN09 EF 9012', status: 'Delivered' },
      ],
    },
  ]
  return (
    <>
      <MockNote>legal entities under the Chinergy group — each keeps its own invoice numbering series.</MockNote>
      <div className="toolbar">
        <button className="btn primary" onClick={() => setShow(true)}>+ New company</button>
        <span style={{ flex: 1 }} />
        <ExcelTools
          entity="Companies"
          headers={['Company name', 'GSTIN', 'State', 'Invoice prefix', 'Contact person', 'Email', 'Phone', 'Address']}
          sample={[['Chinergy Exports Pvt Ltd', '29CHEXP1234A1Z5', 'Karnataka', 'CE/INV/26-27/', 'Suresh M', 'exports@chinergy.in', '+91 98450 00000', 'Bommasandra, Bengaluru']]}
          onRows={importRows}
          onPdf={file => { setF({ name: 'Extracted from ' + file, gstin: '29AIPDF0000A1Z0', state: 'Karnataka', prefix: 'XX/INV/26-27/' }); setShow(true) }}
        />
      </div>
      <DataTable
        exportName="companies"
        cols={[
          { key: 'name', label: 'Company name' }, { key: 'gstin', label: 'GSTIN / Tax ID', mono: true },
          { key: 'state', label: 'State' }, { key: 'prefix', label: 'Invoice series prefix', mono: true },
          { key: 'status', label: 'Status', badge: true },
        ]}
        rows={list}
        actions={{
          custom: [{ icon: '⇄', title: 'View Transactions' }],
          onAction: (a, row) => { if (a === 'View Transactions') setTxnFor(String(row.name)) },
        }}
      />
      {txnFor && <TxnHistoryModal title={`Transactions · ${txnFor}`} onClose={() => setTxnFor(null)} tabs={compTabs} />}
      {show && (
        <Modal title="New company" onClose={() => setShow(false)} wide>
          <div className="form-grid">
            <CField label="Company name" value={f.name} onChange={set('name')} />
            <CField label="GSTIN / Tax ID" value={f.gstin} onChange={set('gstin')} />
            <CField label="State" value={f.state} onChange={set('state')} />
            <CField label="Invoice series prefix" value={f.prefix} onChange={set('prefix')} placeholder="CL/INV/26-27/" />
            <FileUpload label="Company logo" />
          </div>
          <ContactHours />
          <AddressBlock />
          <div className="field" style={{ margin: '12px 0' }}>
            <label>Remarks</label>
            <textarea rows={2} />
          </div>
          <DynamicFields />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={save}>Save company</button>
            <button className="btn" onClick={() => setShow(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </>
  )
}

/* ── Tax & UoM ── */
function TaxUomTab() {
  const [taxes, setTaxes] = useState(seedTaxes)
  const [uoms, setUoms] = useState(seedUoms)
  const [series, setSeries] = useState(seedSeries)
  const [nt, setNt] = useState({ name: '', rate: '', type: 'CGST+SGST' })
  const [nu, setNu] = useState({ name: '', symbol: '', dec: '0' })
  const [ns, setNs] = useState({ company: 'Chinergy Logistics Pvt Ltd', doc: 'Invoice', prefix: '', next: '1' })
  const sample = `${ns.prefix || 'CL/INV/26-27/'}${String(+ns.next || 1).padStart(4, '0')}`
  return (
    <div className="grid cols-2">
      <div className="card">
        <h3>Tax rates</h3>
        <table style={{ marginBottom: 12 }}>
          <thead><tr><th>Name</th><th className="num">Rate %</th><th>Type</th></tr></thead>
          <tbody>
            {taxes.map(t => <tr key={t.name}><td>{t.name}</td><td className="num">{t.rate}%</td><td>{t.type}</td></tr>)}
          </tbody>
        </table>
        <div className="form-grid">
          <CField label="Name" value={nt.name} onChange={v => setNt(s => ({ ...s, name: v }))} placeholder="GST 28%" />
          <CField label="Rate %" value={nt.rate} onChange={v => setNt(s => ({ ...s, rate: v }))} type="number" />
          <CField label="Type" value={nt.type} onChange={v => setNt(s => ({ ...s, type: v }))} options={['CGST+SGST', 'IGST', 'Exempt']} />
        </div>
        <button className="btn sm primary" style={{ marginTop: 10 }}
          onClick={() => { if (nt.name) { setTaxes(t => [...t, { name: nt.name, rate: +nt.rate || 0, type: nt.type }]); setNt({ name: '', rate: '', type: 'CGST+SGST' }) } }}>
          ＋ Add tax rate
        </button>
      </div>

      <div className="card">
        <h3>Units of Measure</h3>
        <table style={{ marginBottom: 12 }}>
          <thead><tr><th>Unit name</th><th>Symbol</th><th className="num">Decimals</th></tr></thead>
          <tbody>
            {uoms.map(u => <tr key={u.symbol}><td>{u.name}</td><td className="mono">{u.symbol}</td><td className="num">{u.dec}</td></tr>)}
          </tbody>
        </table>
        <div className="form-grid">
          <CField label="Unit name" value={nu.name} onChange={v => setNu(s => ({ ...s, name: v }))} />
          <CField label="Symbol" value={nu.symbol} onChange={v => setNu(s => ({ ...s, symbol: v }))} />
          <CField label="Decimal places" value={nu.dec} onChange={v => setNu(s => ({ ...s, dec: v }))} options={['0', '1', '2', '3']} />
        </div>
        <button className="btn sm primary" style={{ marginTop: 10 }}
          onClick={() => { if (nu.name && nu.symbol) { setUoms(u => [...u, { name: nu.name, symbol: nu.symbol, dec: +nu.dec }]); setNu({ name: '', symbol: '', dec: '0' }) } }}>
          ＋ Add UoM
        </button>
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3>Document number series (per company)</h3>
        <table style={{ marginBottom: 12 }}>
          <thead><tr><th>Company</th><th>Document type</th><th>Prefix</th><th className="num">Next number</th><th>Sample format</th></tr></thead>
          <tbody>
            {series.map((s, i) => (
              <tr key={i}>
                <td>{s.company}</td><td>{s.doc}</td><td className="mono">{s.prefix}</td>
                <td className="num">{s.next}</td>
                <td className="mono">{s.prefix}{String(s.next).padStart(4, '0')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="form-grid">
          <CField label="Company" value={ns.company} onChange={v => setNs(s => ({ ...s, company: v }))} options={['Chinergy Logistics Pvt Ltd', 'Chinergy Supply Chain LLP']} />
          <CField label="Document type" value={ns.doc} onChange={v => setNs(s => ({ ...s, doc: v }))} options={['Invoice', 'Delivery Challan', 'GRN', 'Dispatch Order', 'Credit Note']} />
          <CField label="Prefix" value={ns.prefix} onChange={v => setNs(s => ({ ...s, prefix: v }))} placeholder="CL/GRN/26-27/" />
          <CField label="Next number" value={ns.next} onChange={v => setNs(s => ({ ...s, next: v }))} type="number" />
          <div className="field"><label>Sample (auto)</label><input value={sample} disabled /></div>
        </div>
        <button className="btn sm primary" style={{ marginTop: 10 }}
          onClick={() => { if (ns.prefix) { setSeries(s => [...s, { company: ns.company, doc: ns.doc, prefix: ns.prefix, next: +ns.next || 1 }]); setNs({ company: 'Chinergy Logistics Pvt Ltd', doc: 'Invoice', prefix: '', next: '1' }) } }}>
          ＋ Add series
        </button>
      </div>
    </div>
  )
}

/* ── Billing & Rates ── */
type RateCard = {
  id: string; customer: string; from: string; to: string; cycle: string
  storageBasis: string; storage: number; freeDays: number
  recvCtn: number; dispCtn: number; kit: number; bb: number
  label: number; wrap: number; rma: number; doc: number
  minMonthly: number; gst: number; status: string
}
const seedRateCards: RateCard[] = [
  { id: 'RC-C001-FY27', customer: 'C001 · ABC Electronics', from: '2026-04-01', to: '2027-03-31', cycle: 'Monthly', storageBasis: 'Per pallet / day', storage: 25, freeDays: 0, recvCtn: 10, dispCtn: 15, kit: 8, bb: 5, label: 1.5, wrap: 20, rma: 12, doc: 25, minMonthly: 15000, gst: 18, status: 'Active' },
  { id: 'RC-C002-FY27', customer: 'C002 · XYZ Medical', from: '2026-04-01', to: '2027-03-31', cycle: 'Monthly', storageBasis: 'Per pallet / day', storage: 32, freeDays: 2, recvCtn: 12, dispCtn: 18, kit: 10, bb: 6, label: 2, wrap: 22, rma: 15, doc: 25, minMonthly: 25000, gst: 18, status: 'Active' },
  { id: 'RC-C003-FY27', customer: 'C003 · Sunrise Foods', from: '2026-04-01', to: '2027-03-31', cycle: 'Monthly', storageBasis: 'Per pallet / day', storage: 22, freeDays: 0, recvCtn: 9, dispCtn: 14, kit: 8, bb: 5, label: 1.5, wrap: 20, rma: 10, doc: 25, minMonthly: 10000, gst: 18, status: 'Active' },
  { id: 'RC-C004-DRAFT', customer: 'C004 · Rahul Traders', from: '2026-07-01', to: '2027-03-31', cycle: 'Monthly', storageBasis: 'Per bin / day', storage: 12, freeDays: 0, recvCtn: 10, dispCtn: 15, kit: 8, bb: 5, label: 1.5, wrap: 20, rma: 12, doc: 25, minMonthly: 5000, gst: 18, status: 'Draft' },
  { id: 'RC-C001-FY26', customer: 'C001 · ABC Electronics', from: '2025-04-01', to: '2026-03-31', cycle: 'Monthly', storageBasis: 'Per pallet / day', storage: 22, freeDays: 0, recvCtn: 9, dispCtn: 13, kit: 7, bb: 4, label: 1.25, wrap: 18, rma: 10, doc: 20, minMonthly: 12000, gst: 18, status: 'Expired' },
]
const chargeCatalog = [
  { cat: 'Storage', charge: 'Pallet storage', basis: 'Per pallet / day', rate: 25, sac: '996729', note: 'Daily occupied pallet positions (snapshot at midnight)' },
  { cat: 'Storage', charge: 'Bin / shelf storage', basis: 'Per bin / day', rate: 12, sac: '996729', note: 'Small-lot bins for loose & co-located goods' },
  { cat: 'Storage', charge: 'Area storage', basis: 'Per sq.ft / month', rate: 38, sac: '996729', note: 'Floor / bulk area on dedicated footprint' },
  { cat: 'Storage', charge: 'Volume storage', basis: 'Per CBM / month', rate: 450, sac: '996729', note: 'Cubic-metre based for odd-size cargo' },
  { cat: 'Inbound', charge: 'Receiving', basis: 'Per carton', rate: 10, sac: '996719', note: 'Unload, scan, GRN & putaway to bin' },
  { cat: 'Inbound', charge: 'Receiving (palletised)', basis: 'Per pallet', rate: 60, sac: '996719', note: 'Full-pallet receipt incl. putaway' },
  { cat: 'Outbound', charge: 'Dispatch', basis: 'Per carton', rate: 15, sac: '996719', note: 'Pick, pack, label & load' },
  { cat: 'Outbound', charge: 'Dispatch (palletised)', basis: 'Per pallet', rate: 80, sac: '996719', note: 'Full-pallet dispatch incl. loading' },
  { cat: 'Processing', charge: 'Kitting / assembly', basis: 'Per kit', rate: 8, sac: '998540', note: 'BOM-based kit build incl. consumables scan' },
  { cat: 'Processing', charge: 'Break bulk', basis: 'Per carton', rate: 5, sac: '998540', note: 'Master-carton split into child HUs' },
  { cat: 'VAS', charge: 'Labelling / stickering', basis: 'Per label', rate: 1.5, sac: '998540', note: 'Barcode / MRP / compliance labels' },
  { cat: 'VAS', charge: 'Shrink wrap', basis: 'Per pallet', rate: 20, sac: '998540', note: 'Stretch-wrap & strapping' },
  { cat: 'Returns', charge: 'Returns processing', basis: 'Per carton', rate: 12, sac: '996719', note: 'RMA receipt, inspect & disposition' },
  { cat: 'Documentation', charge: 'Document fee', basis: 'Per document', rate: 25, sac: '998599', note: 'Challan / invoice / e-way bill prep' },
]
const rcInvoices = [
  { date: '2026-06-01', id: 'BILL-2026-05', period: 'May 2026', storage: '₹19,375', txn: '₹8,420', gst: '₹5,003', total: '₹32,798', status: 'Sent' },
  { date: '2026-05-01', id: 'BILL-2026-04', period: 'Apr 2026', storage: '₹18,750', txn: '₹7,130', gst: '₹4,658', total: '₹30,538', status: 'Paid' },
]
const inr = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })

function BillingTab() {
  const [cards, setCards] = useState(seedRateCards)
  const [show, setShow] = useState(false)
  const [txnFor, setTxnFor] = useState<string | null>(null)
  const blank = {
    customer: '', from: '2026-04-01', to: '2027-03-31', cycle: 'Monthly',
    storageBasis: 'Per pallet / day', storage: '25', freeDays: '0',
    recvCtn: '10', recvPal: '60', dispCtn: '15', dispPal: '80', kit: '8', bb: '5',
    label: '1.50', wrap: '20', rma: '12', doc: '25',
    minMonthly: '10000', insurance: '0.05', gst: '18', remarks: '',
  }
  const [f, setF] = useState(blank)
  const set = (k: string) => (v: string) => setF(s => ({ ...s, [k]: v }))
  const save = () => {
    if (!f.customer) return alert('Customer is required')
    if (cards.some(c => c.customer === f.customer && c.status === 'Active' && f.from <= c.to && f.to >= c.from))
      return alert('An active rate card already overlaps this period for the selected customer.')
    setCards(l => [{
      id: `RC-${f.customer.slice(0, 4)}-${f.from.slice(0, 4)}`, customer: f.customer, from: f.from, to: f.to, cycle: f.cycle,
      storageBasis: f.storageBasis, storage: +f.storage || 0, freeDays: +f.freeDays || 0,
      recvCtn: +f.recvCtn || 0, dispCtn: +f.dispCtn || 0, kit: +f.kit || 0, bb: +f.bb || 0,
      label: +f.label || 0, wrap: +f.wrap || 0, rma: +f.rma || 0, doc: +f.doc || 0,
      minMonthly: +f.minMonthly || 0, gst: +f.gst || 18, status: 'Active',
    }, ...l])
    setShow(false); setF(blank)
  }
  const importRows = (rows: Record<string, any>[]) => {
    let ok = 0, skip = 0
    rows.forEach(r => {
      const cust = String(r['Customer'] ?? '').trim()
      if (!cust) { skip++; return }
      setCards(l => [...l, {
        id: `RC-${cust.slice(0, 4)}-IMP`, customer: cust,
        from: String(r['Effective from'] ?? '2026-04-01'), to: String(r['Effective to'] ?? '2027-03-31'), cycle: 'Monthly',
        storageBasis: 'Per pallet / day', storage: +r['Storage ₹/pallet/day'] || 0, freeDays: +r['Free days'] || 0,
        recvCtn: +r['Receiving ₹/carton'] || 0, dispCtn: +r['Dispatch ₹/carton'] || 0,
        kit: +r['Kitting ₹/kit'] || 0, bb: +r['Break bulk ₹/carton'] || 0,
        label: 1.5, wrap: 20, rma: 12, doc: 25, minMonthly: +r['Min monthly ₹'] || 0, gst: 18, status: 'Draft',
      }])
      ok++
    })
    alert(`Import complete — ${ok} rate card(s) added as Draft, ${skip} skipped (missing customer).`)
  }
  /* estimator */
  const [est, setEst] = useState({ card: 'RC-C001-FY27', pallets: '25', days: '30', inCtn: '420', outCtn: '380', kits: '120', bbCtn: '160' })
  const eset = (k: string) => (v: string) => setEst(s => ({ ...s, [k]: v }))
  const rc = cards.find(c => c.id === est.card) || cards[0]
  const eLines = rc ? [
    { d: `Storage — ${+est.pallets} pallets × ${+est.days} days × ${inr(rc.storage)}`, v: +est.pallets * +est.days * rc.storage },
    { d: `Receiving — ${+est.inCtn} cartons × ${inr(rc.recvCtn)}`, v: +est.inCtn * rc.recvCtn },
    { d: `Dispatch — ${+est.outCtn} cartons × ${inr(rc.dispCtn)}`, v: +est.outCtn * rc.dispCtn },
    { d: `Kitting — ${+est.kits} kits × ${inr(rc.kit)}`, v: +est.kits * rc.kit },
    { d: `Break bulk — ${+est.bbCtn} cartons × ${inr(rc.bb)}`, v: +est.bbCtn * rc.bb },
  ] : []
  const eSub = eLines.reduce((s, l) => s + l.v, 0)
  const eBase = Math.max(eSub, rc?.minMonthly || 0)
  const eGst = eBase * (rc?.gst || 18) / 100

  return (
    <>
      <div className="toolbar">
        <button className="btn primary" onClick={() => setShow(true)}>+ New rate card</button>
        <span style={{ flex: 1 }} />
        <ExcelTools
          entity="Rate cards"
          headers={['Customer', 'Effective from', 'Effective to', 'Storage ₹/pallet/day', 'Free days', 'Receiving ₹/carton', 'Dispatch ₹/carton', 'Kitting ₹/kit', 'Break bulk ₹/carton', 'Min monthly ₹']}
          sample={[['C005 · New Customer', '2026-07-01', '2027-03-31', 25, 0, 10, 15, 8, 5, 10000]]}
          onRows={importRows}
        />
      </div>

      <h3 style={{ fontSize: 14.5, margin: '4px 0 10px' }}>Customer rate cards</h3>
      <DataTable
        exportName="rate-cards"
        cols={[
          { key: 'id', label: 'Rate card', mono: true }, { key: 'customer', label: 'Customer' },
          { key: 'from', label: 'From', mono: true }, { key: 'to', label: 'To', mono: true },
          { key: 'storage', label: 'Storage ₹/pallet/day', num: true }, { key: 'recvCtn', label: 'Recv ₹/ctn', num: true },
          { key: 'dispCtn', label: 'Disp ₹/ctn', num: true }, { key: 'kit', label: 'Kitting ₹/kit', num: true },
          { key: 'bb', label: 'Break bulk ₹/ctn', num: true }, { key: 'minMonthly', label: 'Min monthly ₹', num: true },
          { key: 'status', label: 'Status', badge: true },
        ]}
        rows={cards}
        actions={{
          custom: [{ icon: '⇄', title: 'View Invoices' }],
          onAction: (a, row) => { if (a === 'View Invoices') setTxnFor(String(row.customer)) },
        }}
      />

      <div className="grid cols-2" style={{ marginTop: 16, alignItems: 'start' }}>
        <div className="card">
          <h3>Charge type catalogue <span className="muted" style={{ fontWeight: 400, fontSize: 12 }}>— default rates, overridden per customer rate card</span></h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Category</th><th>Charge</th><th>Billing basis</th><th className="num">Default rate</th><th>SAC</th><th>What it covers</th></tr></thead>
              <tbody>
                {chargeCatalog.map((c, i) => (
                  <tr key={i}>
                    <td><Badge>{c.cat}</Badge></td>
                    <td>{c.charge}</td><td>{c.basis}</td>
                    <td className="num mono">{inr(c.rate)}</td>
                    <td className="mono">{c.sac}</td>
                    <td className="muted" style={{ fontSize: 12 }}>{c.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>GST 18% applies on all warehousing & handling charges. Storage is computed on daily occupied locations (midnight snapshot).</div>
        </div>

        <div className="card">
          <h3>Billing estimator <span className="muted" style={{ fontWeight: 400, fontSize: 12 }}>— example: 25 pallets × ₹25/day</span></h3>
          <div className="form-grid">
            <CField label="Rate card" value={est.card} onChange={eset('card')} options={cards.map(c => c.id)} />
            <CField label="Avg pallets stored / day" value={est.pallets} onChange={eset('pallets')} type="number" />
            <CField label="Days in period" value={est.days} onChange={eset('days')} type="number" />
            <CField label="Cartons received" value={est.inCtn} onChange={eset('inCtn')} type="number" />
            <CField label="Cartons dispatched" value={est.outCtn} onChange={eset('outCtn')} type="number" />
            <CField label="Kits assembled" value={est.kits} onChange={eset('kits')} type="number" />
            <CField label="Break bulk cartons" value={est.bbCtn} onChange={eset('bbCtn')} type="number" />
          </div>
          <table style={{ marginTop: 12 }}>
            <tbody>
              {eLines.map((l, i) => <tr key={i}><td>{l.d}</td><td className="num mono">{inr(l.v)}</td></tr>)}
              <tr><td><b>Subtotal</b></td><td className="num mono"><b>{inr(eSub)}</b></td></tr>
              {eBase > eSub && <tr><td className="muted">Minimum monthly billing applied ({inr(rc.minMonthly)})</td><td className="num mono">{inr(eBase)}</td></tr>}
              <tr><td>GST @ {rc?.gst || 18}%</td><td className="num mono">{inr(eGst)}</td></tr>
              <tr><td><b>Invoice total</b></td><td className="num mono"><b>{inr(eBase + eGst)}</b></td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {txnFor && (
        <TxnHistoryModal
          title={`Invoices · ${txnFor}`}
          onClose={() => setTxnFor(null)}
          tabs={[{
            label: 'Invoices',
            cols: [
              { key: 'id', label: 'Invoice', mono: true }, { key: 'period', label: 'Period' },
              { key: 'storage', label: 'Storage', num: true }, { key: 'txn', label: 'Transactions', num: true },
              { key: 'gst', label: 'GST', num: true }, { key: 'total', label: 'Total', num: true },
              { key: 'status', label: 'Status', badge: true },
            ],
            rows: rcInvoices,
          }]}
        />
      )}

      {show && (
        <Modal title="New rate card" onClose={() => setShow(false)} wide>
          <div className="form-grid">
            <CField label="Customer" value={f.customer} onChange={set('customer')}
              options={['C001 · ABC Electronics', 'C002 · XYZ Medical', 'C003 · Sunrise Foods', 'C004 · Rahul Traders']} />
            <CField label="Effective from" value={f.from} onChange={set('from')} type="date" />
            <CField label="Effective to" value={f.to} onChange={set('to')} type="date" />
            <CField label="Billing cycle" value={f.cycle} onChange={set('cycle')} options={['Monthly', 'Fortnightly', 'Weekly']} />
          </div>

          <h4 className="rc-sec">Storage charges</h4>
          <div className="form-grid">
            <CField label="Billing basis" value={f.storageBasis} onChange={set('storageBasis')}
              options={['Per pallet / day', 'Per bin / day', 'Per sq.ft / month', 'Per CBM / month']} />
            <CField label="Rate (₹)" value={f.storage} onChange={set('storage')} type="number" />
            <CField label="Free storage days (per receipt)" value={f.freeDays} onChange={set('freeDays')} type="number" />
          </div>

          <h4 className="rc-sec">Handling — inbound &amp; outbound</h4>
          <div className="form-grid">
            <CField label="Receiving (₹ / carton)" value={f.recvCtn} onChange={set('recvCtn')} type="number" />
            <CField label="Receiving (₹ / pallet)" value={f.recvPal} onChange={set('recvPal')} type="number" />
            <CField label="Dispatch (₹ / carton)" value={f.dispCtn} onChange={set('dispCtn')} type="number" />
            <CField label="Dispatch (₹ / pallet)" value={f.dispPal} onChange={set('dispPal')} type="number" />
          </div>

          <h4 className="rc-sec">Processing &amp; value-added services</h4>
          <div className="form-grid">
            <CField label="Kitting (₹ / kit)" value={f.kit} onChange={set('kit')} type="number" />
            <CField label="Break bulk (₹ / carton)" value={f.bb} onChange={set('bb')} type="number" />
            <CField label="Labelling (₹ / label)" value={f.label} onChange={set('label')} type="number" />
            <CField label="Shrink wrap (₹ / pallet)" value={f.wrap} onChange={set('wrap')} type="number" />
            <CField label="Returns processing (₹ / carton)" value={f.rma} onChange={set('rma')} type="number" />
            <CField label="Documentation (₹ / document)" value={f.doc} onChange={set('doc')} type="number" />
          </div>

          <h4 className="rc-sec">Commercial terms</h4>
          <div className="form-grid">
            <CField label="Minimum monthly billing (₹)" value={f.minMonthly} onChange={set('minMonthly')} type="number" />
            <CField label="Insurance (% of declared value / month)" value={f.insurance} onChange={set('insurance')} type="number" />
            <CField label="GST (%)" value={f.gst} onChange={set('gst')} type="number" />
          </div>

          <div className="field" style={{ margin: '12px 0' }}>
            <label>Remarks</label>
            <textarea rows={2} value={f.remarks} onChange={e => setF(s => ({ ...s, remarks: e.target.value }))} placeholder="Special rates for festive season, escalation clause…" />
          </div>
          <NamedDocs max={10} />
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="btn primary" onClick={save}>Save rate card</button>
            <button className="btn" onClick={() => setShow(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </>
  )
}
