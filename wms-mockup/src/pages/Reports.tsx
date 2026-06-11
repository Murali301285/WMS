import { useState } from 'react'
import { PageHead, DataTable, Col } from '../components'

type Report = { id: string; ico: string; name: string; desc: string; cols: Col[]; rows: Record<string, any>[] }

const reports: Report[] = [
  {
    id: 'stock', ico: '📦', name: 'Stock summary', desc: 'Live stock by item, with reorder status',
    cols: [
      { key: 'sku', label: 'SKU', mono: true }, { key: 'item', label: 'Item' },
      { key: 'category', label: 'Category' }, { key: 'uom', label: 'UoM' },
      { key: 'stock', label: 'In stock', num: true }, { key: 'reorder', label: 'Reorder', num: true },
      { key: 'status', label: 'Status', badge: true },
    ],
    rows: [
      { sku: 'ABC001', item: 'Mobile Charger 20W', category: 'Finished goods', uom: 'EA', stock: 1180, reorder: 500, status: 'OK' },
      { sku: 'ABC002', item: 'USB Cable Type-C 1m', category: 'Finished goods', uom: 'EA', stock: 2350, reorder: 800, status: 'OK' },
      { sku: 'ABC003', item: 'User Manual (Starter)', category: 'Packaging', uom: 'EA', stock: 800, reorder: 1000, status: 'Low' },
      { sku: 'XYZ010', item: 'Surgical Gloves Box (100)', category: 'Finished goods', uom: 'BOX', stock: 640, reorder: 200, status: 'OK' },
      { sku: 'XYZ011', item: 'Paracetamol 500mg Strip', category: 'Finished goods', uom: 'STRIP', stock: 5200, reorder: 2000, status: 'OK' },
      { sku: 'SRV001', item: 'Thermal Label Roll 4x6', category: 'Spares', uom: 'ROLL', stock: 35, reorder: 50, status: 'Low' },
    ],
  },
  {
    id: 'lowstock', ico: '📉', name: 'Low-stock / reorder', desc: 'Items below reorder with suggested PO qty',
    cols: [
      { key: 'sku', label: 'SKU', mono: true }, { key: 'item', label: 'Item' },
      { key: 'stock', label: 'In stock', num: true }, { key: 'reorder', label: 'Reorder level', num: true },
      { key: 'shortfall', label: 'Shortfall', num: true }, { key: 'po', label: 'Suggested reorder qty', num: true },
    ],
    rows: [
      { sku: 'ABC003', item: 'User Manual (Starter)', stock: 800, reorder: 1000, shortfall: 200, po: 1200 },
      { sku: 'SRV001', item: 'Thermal Label Roll 4x6', stock: 35, reorder: 50, shortfall: 15, po: 100 },
    ],
  },
  {
    id: 'valuation', ico: '💰', name: 'Stock valuation', desc: 'FIFO / weighted-avg valuation by company',
    cols: [
      { key: 'company', label: 'Company' }, { key: 'category', label: 'Category' },
      { key: 'units', label: 'Units', num: true }, { key: 'method', label: 'Method' },
      { key: 'value', label: 'Value (₹)', num: true },
    ],
    rows: [
      { company: 'Chinergy Logistics Pvt Ltd', category: 'Finished goods', units: 9370, method: 'FIFO', value: '₹14,38,260' },
      { company: 'Chinergy Logistics Pvt Ltd', category: 'Packaging', units: 800, method: 'Weighted avg', value: '₹3,200' },
      { company: 'Chinergy Supply Chain LLP', category: 'Spares', units: 35, method: 'Weighted avg', value: '₹6,300' },
    ],
  },
  {
    id: 'sales', ico: '🧾', name: 'Sales & invoice register', desc: 'GST-ready sales register & tax summary',
    cols: [
      { key: 'inv', label: 'Invoice #', mono: true }, { key: 'date', label: 'Date' },
      { key: 'customer', label: 'Customer' }, { key: 'taxable', label: 'Taxable (₹)', num: true },
      { key: 'gst', label: 'GST 18% (₹)', num: true }, { key: 'total', label: 'Total (₹)', num: true },
      { key: 'status', label: 'Status', badge: true },
    ],
    rows: [
      { inv: 'CL/INV/26-27/0480', date: '2026-05-31', customer: 'ABC Electronics', taxable: '₹27,795', gst: '₹5,003', total: '₹32,798', status: 'Paid' },
      { inv: 'CL/INV/26-27/0481', date: '2026-05-31', customer: 'XYZ Medical', taxable: '₹43,806', gst: '₹7,885', total: '₹51,691', status: 'Sent' },
      { inv: 'CL/INV/26-27/0482', date: '2026-05-31', customer: 'Sunrise Foods', taxable: '₹13,500', gst: '₹2,430', total: '₹15,930', status: 'Draft' },
    ],
  },
]

export default function Reports() {
  const [sel, setSel] = useState('stock')
  const r = reports.find(x => x.id === sel)!
  return (
    <>
      <PageHead title="Reports" sub="Operational & financial reports across companies and locations" />
      <div className="grid cols-4" style={{ marginBottom: 16 }}>
        {reports.map(x => (
          <div key={x.id} className="card" onClick={() => setSel(x.id)}
            style={{ cursor: 'pointer', borderColor: sel === x.id ? 'var(--primary)' : 'var(--border)', borderWidth: sel === x.id ? 2 : 1 }}>
            <div style={{ fontSize: 22 }}>{x.ico}</div>
            <b style={{ display: 'block', margin: '6px 0 2px' }}>{x.name}</b>
            <span className="muted" style={{ fontSize: 12 }}>{x.desc}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <h3 style={{ fontSize: 14.5, margin: 0 }}>{r.name} — live output</h3>
        <button className="btn sm">📧 Schedule email</button>
      </div>
      <DataTable exportName={r.id + '-report'} cols={r.cols} rows={r.rows} />
    </>
  )
}
