import { useState } from 'react'
import { PageHead, DataTable, CField, Flow, MockNote, Modal, Badge } from '../components'
import { TxnModal, TxnFooter, SecTitle, LineItems } from '../txn'
import { kits, kittingOrders } from '../mockData'

const CUSTS = ['C001 · ABC Electronics', 'C002 · XYZ Medical', 'C003 · Sunrise Foods']
const fullCust = (code: string) => CUSTS.find(c => c.startsWith(code)) ?? code
const BOM_LINES: Record<string, string[]> = {
  KIT001: ['ABC001 · Mobile Charger 20W × 1', 'ABC002 · USB Cable Type-C × 1', 'ABC003 · User Manual × 1'],
}

export default function Kitting() {
  const [kitList, setKitList] = useState([...kits])
  const [koList, setKoList] = useState([...kittingOrders])
  const [showBom, setShowBom] = useState(false)
  const [showKo, setShowKo] = useState(false)
  const [editKit, setEditKit] = useState<string | null>(null)   // kit sku being edited
  const [editKo, setEditKo] = useState<string | null>(null)     // KO id being edited
  const [viewKit, setViewKit] = useState<Record<string, any> | null>(null)
  const [viewKo, setViewKo] = useState<Record<string, any> | null>(null)
  const [bf, setBf] = useState({ sku: '', name: '', customer: CUSTS[0] })
  const [kf, setKf] = useState({ kit: 'KIT001 · Starter Kit', qty: '', station: 'Kitting Stn 1', due: '', priority: 'Normal' })

  const saveBom = () => {
    if (!bf.sku || !bf.name) return alert('Kit SKU and name are required')
    if (editKit) {
      setKitList(l => l.map(k => (k.kit === editKit ? { ...k, kit: bf.sku, name: bf.name, customer: bf.customer.split(' ')[0] } : k)))
    } else {
      if (kitList.some(k => k.kit === bf.sku)) return alert('Kit SKU must be unique')
      setKitList(l => [...l, { kit: bf.sku, name: bf.name, customer: bf.customer.split(' ')[0], components: 'per BOM lines', built: 0, status: 'Active BOM' }])
    }
    setShowBom(false); setEditKit(null); setBf({ sku: '', name: '', customer: CUSTS[0] })
  }
  const saveKo = (status: string) => {
    if (!kf.qty || !kf.due) return alert('Quantity and due date are required')
    if (editKo) {
      setKoList(l => l.map(o => (o.id === editKo ? { ...o, kit: kf.kit.split(' ')[0], qtyOrdered: +kf.qty, station: kf.station, due: kf.due } : o)))
    } else {
      setKoList(l => [{ id: 'KO0006', kit: kf.kit.split(' ')[0], customer: 'C001', qtyOrdered: +kf.qty, qtyBuilt: 0, station: kf.station, due: kf.due, status }, ...l])
    }
    setShowKo(false); setEditKo(null); setKf({ kit: 'KIT001 · Starter Kit', qty: '', station: 'Kitting Stn 1', due: '', priority: 'Normal' })
  }

  return (
    <>
      <PageHead title="Kitting" sub="Consume component SKUs per BOM → produce kit SKU; inventory adjusted atomically" actions={<><button className="btn" onClick={() => { setEditKit(null); setShowBom(true) }}>+ New BOM</button><button className="btn primary" onClick={() => { setEditKo(null); setShowKo(true) }}>+ Kitting Order</button></>} />
      <Flow steps={['Kitting Order', 'Pick Components', 'Assemble at Station', 'Scan-confirm Kits', 'Kit SKU into Stock']} />
      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <h3>BOM — KIT001 · Starter Kit (C001)</h3>
          <div className="p-row"><span className="mono">ABC001</span><span>Mobile Charger 20W × 1</span></div>
          <div className="p-row"><span className="mono">ABC002</span><span>USB Cable Type-C × 1</span></div>
          <div className="p-row"><span className="mono">ABC003</span><span>User Manual × 1</span></div>
          <div className="p-row"><span><b>Output</b></span><span className="mono"><b>KIT001 × 1</b></span></div>
        </div>
        <div className="card">
          <h3>KO0005 — Build Progress</h3>
          <div className="kv">
            <span className="k">Ordered</span><span>300 kits</span>
            <span className="k">Built</span><span>250 kits (83%)</span>
            <span className="k">Component check</span><span>ABC003 limiting — 800 available</span>
            <span className="k">Billing</span><span>250 × ₹8 = ₹2,000 (auto)</span>
          </div>
          <div className="bar-track" style={{ marginTop: 10 }}><div className="bar-fill" style={{ width: '83%' }} /></div>
          <div style={{ marginTop: 12 }}><button className="btn primary">Scan-confirm Next Batch</button></div>
        </div>
      </div>
      <MockNote>reverse kitting (de-kit) supported in real build for returns.</MockNote>

      <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>Kit Masters</h3>
      <DataTable
        exportName="kit-masters"
        cols={[
          { key: 'kit', label: 'Kit SKU', mono: true }, { key: 'name', label: 'Name' },
          { key: 'customer', label: 'Customer', mono: true }, { key: 'components', label: 'Components (BOM)' },
          { key: 'built', label: 'Built (MTD)', num: true }, { key: 'status', label: 'Status', badge: true },
        ]}
        rows={kitList}
        actions={{
          del: false,
          custom: [{ icon: '✎', title: 'Edit' }, { icon: '⊘', title: 'Mark Inactive / Active' }],
          onAction: (a, row) => {
            if (a === 'view') setViewKit(row)
            if (a === 'Edit') { setBf({ sku: String(row.kit), name: String(row.name), customer: fullCust(String(row.customer)) }); setEditKit(String(row.kit)); setShowBom(true) }
            if (a === 'Mark Inactive / Active') setKitList(l => l.map(k => (k.kit === row.kit ? { ...k, status: k.status === 'Inactive' ? 'Active BOM' : 'Inactive' } : k)))
          },
        }}
      />

      <h3 style={{ fontSize: 14.5, margin: '18px 0 10px' }}>Kitting Orders</h3>
      <DataTable
        exportName="kitting-orders"
        cols={[
          { key: 'id', label: 'KO #', mono: true }, { key: 'kit', label: 'Kit', mono: true },
          { key: 'customer', label: 'Customer', mono: true }, { key: 'qtyOrdered', label: 'Ordered', num: true },
          { key: 'qtyBuilt', label: 'Built', num: true }, { key: 'station', label: 'Station' },
          { key: 'due', label: 'Due' }, { key: 'status', label: 'Status', badge: true },
        ]}
        rows={koList}
        actions={{
          del: false,
          custom: [{ icon: '✎', title: 'Edit' }, { icon: '⊘', title: 'Mark Inactive / Active' }],
          onAction: (a, row) => {
            if (a === 'view') setViewKo(row)
            if (a === 'Edit') {
              if (row.status === 'Completed') return alert('Completed orders cannot be edited.')
              setKf({ kit: `${row.kit} · Starter Kit`, qty: String(row.qtyOrdered), station: String(row.station), due: String(row.due), priority: 'Normal' })
              setEditKo(String(row.id)); setShowKo(true)
            }
            if (a === 'Mark Inactive / Active') {
              if (row.status === 'Completed') return alert('Completed orders cannot be deactivated.')
              setKoList(l => l.map(o => (o.id === row.id ? { ...o, status: o.status === 'Inactive' ? 'Open' : 'Inactive' } : o)))
            }
          },
        }}
      />

      {viewKit && (
        <Modal title={`Kit master · ${viewKit.kit}`} onClose={() => setViewKit(null)}>
          <div className="kv">
            <span className="k">Kit SKU</span><span className="mono">{viewKit.kit}</span>
            <span className="k">Name</span><span>{viewKit.name}</span>
            <span className="k">Customer</span><span>{fullCust(String(viewKit.customer))}</span>
            <span className="k">Built (MTD)</span><span>{viewKit.built}</span>
            <span className="k">Status</span><span><Badge>{String(viewKit.status)}</Badge></span>
            <span className="k">Kitting charge</span><span>₹8 / kit (from rate card)</span>
          </div>
          <h4 style={{ margin: '14px 0 6px', fontSize: 13 }}>BOM — components per kit</h4>
          {(BOM_LINES[String(viewKit.kit)] ?? ['Components defined per BOM lines']).map(l => (
            <div key={l} className="p-row"><span>{l}</span></div>
          ))}
          <div className="p-row"><span><b>Output</b></span><span className="mono"><b>{viewKit.kit} × 1</b></span></div>
          <div style={{ marginTop: 14 }}><button className="btn" onClick={() => setViewKit(null)}>Close</button></div>
        </Modal>
      )}

      {viewKo && (
        <Modal title={`Kitting order · ${viewKo.id}`} onClose={() => setViewKo(null)}>
          <div className="kv">
            <span className="k">KO #</span><span className="mono">{viewKo.id}</span>
            <span className="k">Kit</span><span className="mono">{viewKo.kit}</span>
            <span className="k">Customer</span><span>{fullCust(String(viewKo.customer))}</span>
            <span className="k">Ordered</span><span>{viewKo.qtyOrdered} kits</span>
            <span className="k">Built</span><span>{viewKo.qtyBuilt} kits ({Math.round((+viewKo.qtyBuilt / Math.max(1, +viewKo.qtyOrdered)) * 100)}%)</span>
            <span className="k">Station</span><span>{viewKo.station}</span>
            <span className="k">Due</span><span>{viewKo.due}</span>
            <span className="k">Status</span><span><Badge>{String(viewKo.status)}</Badge></span>
            <span className="k">Billing (auto)</span><span>{viewKo.qtyBuilt} × ₹8 = ₹{(+viewKo.qtyBuilt * 8).toLocaleString('en-IN')}</span>
          </div>
          <div className="bar-track" style={{ marginTop: 12 }}><div className="bar-fill" style={{ width: `${Math.round((+viewKo.qtyBuilt / Math.max(1, +viewKo.qtyOrdered)) * 100)}%` }} /></div>
          <div style={{ marginTop: 14 }}><button className="btn" onClick={() => setViewKo(null)}>Close</button></div>
        </Modal>
      )}

      {showBom && (
        <TxnModal ico="grid" title={editKit ? `Edit BOM — ${editKit}` : 'New BOM (Kit Master)'} onClose={() => { setShowBom(false); setEditKit(null) }}
          footer={<TxnFooter onClose={() => { setShowBom(false); setEditKit(null) }} onPost={saveBom} postLabel={editKit ? 'Update BOM' : 'Save BOM'} />}>
          <SecTitle>Kit details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <CField label="Kit SKU *" value={bf.sku} onChange={v => setBf(s2 => ({ ...s2, sku: v }))} placeholder="KIT002" />
            <CField label="Kit name *" value={bf.name} onChange={v => setBf(s2 => ({ ...s2, name: v }))} placeholder="Travel Kit" />
            <CField label="Customer *" value={bf.customer} onChange={v => setBf(s2 => ({ ...s2, customer: v }))} options={CUSTS} />
            <div className="field"><label>Output per build</label><input value="1 kit" disabled /></div>
          </div>
          <SecTitle>Component lines (consumed per kit)</SecTitle>
          <LineItems simple />
          <div className="note" style={{ marginTop: 12 }}>Reverse kitting (de-kit) uses the same BOM for returns.</div>
        </TxnModal>
      )}

      {showKo && (
        <TxnModal ico="tool" title={editKo ? `Edit Kitting Order — ${editKo}` : 'New Kitting Order'} onClose={() => { setShowKo(false); setEditKo(null) }}
          footer={<TxnFooter onClose={() => { setShowKo(false); setEditKo(null) }} onDraft={editKo ? undefined : () => saveKo('Open')} onPost={() => saveKo('In Progress')} postLabel={editKo ? 'Update order' : 'Release to station'} />}>
          <SecTitle>Order details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="field"><label>Reference no.</label><input value={editKo ?? 'KO0006'} disabled /></div>
            <CField label="Kit (BOM) *" value={kf.kit} onChange={v => setKf(s2 => ({ ...s2, kit: v }))} options={['KIT001 · Starter Kit']} />
            <CField label="Quantity to build *" value={kf.qty} onChange={v => setKf(s2 => ({ ...s2, qty: v }))} type="number" />
            <CField label="Station" value={kf.station} onChange={v => setKf(s2 => ({ ...s2, station: v }))} options={['Kitting Stn 1', 'Kitting Stn 2', 'Hosur Unit']} />
            <CField label="Due date *" value={kf.due} onChange={v => setKf(s2 => ({ ...s2, due: v }))} type="date" />
            <CField label="Priority" value={kf.priority} onChange={v => setKf(s2 => ({ ...s2, priority: v }))} options={['Normal', 'High', 'Urgent']} />
          </div>
          <SecTitle>Component availability check (auto)</SecTitle>
          <div className="p-row"><span className="mono">ABC001 · Charger</span><span className="badge green">{'980 available ✓'}</span></div>
          <div className="p-row"><span className="mono">ABC002 · USB Cable</span><span className="badge green">{'2,000 available ✓'}</span></div>
          <div className="p-row"><span className="mono">ABC003 · Manual</span><span className="badge amber">{'800 available — limiting'}</span></div>
        </TxnModal>
      )}
    </>
  )
}
