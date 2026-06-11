import { useState } from 'react'
import { PageHead, DataTable, ScanBox, Flow, Modal, Badge } from '../components'
import { putawayTasks } from '../mockData'

const HU_DETAIL: Record<string, { desc: string; cust: string; grn: string; lot: string; reason: string }> = {
  HU000015: { desc: 'SUN005 · Basmati Rice 5kg · 200 BAG', cust: 'C003 · Sunrise Foods', grn: 'GRN0041', lot: 'L250309', reason: 'Zone B, ground level — heavy item rule' },
  HU000016: { desc: 'XYZ010 · Surgical Gloves Box · 60 BOX', cust: 'C002 · XYZ Medical', grn: 'GRN0042', lot: 'L250310', reason: 'Zone A — FEFO adjacency with existing lot' },
  HU000014: { desc: 'ABC003 · User Manual (Starter) · 90 EA', cust: 'C001 · ABC Electronics', grn: 'GRN0040', lot: '—', reason: 'Customer zone affinity (C001 → Zone A)' },
}
const ALT_BINS = ['WH01-B01-02-02', 'WH01-A01-03-01', 'WH01-B02-01-03', 'WH01-A02-02-04']

export default function Putaway() {
  const [tasks, setTasks] = useState([...putawayTasks])
  const [activeHu, setActiveHu] = useState('HU000015')
  const [viewHu, setViewHu] = useState<string | null>(null)
  const [rescans, setRescans] = useState(0)
  const active = tasks.find(t => t.hu === activeHu)
  const det = active ? HU_DETAIL[active.hu] : undefined
  const view = viewHu ? tasks.find(t => t.hu === viewHu) : undefined
  const vdet = view ? HU_DETAIL[view.hu] : undefined

  const rescan = (hu: string) => {
    const alt = ALT_BINS[rescans % ALT_BINS.length]
    setRescans(n => n + 1)
    setTasks(l => l.map(t => (t.hu === hu ? { ...t, suggested: alt, status: 'Open' } : t)))
    setActiveHu(hu)
    alert(`${hu} rescanned — system re-suggested ${alt} (capacity & FEFO re-checked). Loaded as active task.`)
  }
  const confirm = () => {
    if (!active) return
    if (active.status === 'Done') return alert('This task is already completed.')
    setTasks(l => l.map(t => (t.hu === active.hu ? { ...t, status: 'Done' } : t)))
    alert(`Putaway confirmed — ${active.hu} stored at ${active.suggested}. Inventory & bin occupancy updated, audit logged.`)
    const next = tasks.find(t => t.status === 'Open' && t.hu !== active.hu)
    if (next) setActiveHu(next.hu)
  }

  return (
    <>
      <PageHead title="Putaway" sub="Scan HU → scan suggested location → inventory updated + audit logged" />
      <Flow steps={['Scan HU', 'System suggests location', 'Scan Location', 'Confirm']} current={1} />
      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <ScanBox label="Step 1 — Scan Handling Unit" placeholder={active?.hu ?? 'HU000015'} />
        <ScanBox label="Step 3 — Scan Location" placeholder={active?.suggested ?? 'WH01-B02-03-04'} />
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Active Task {active && <Badge>{active.status}</Badge>}</h3>
        {active && det ? (
          <div className="kv">
            <span className="k">HU</span><span className="mono">{active.hu} — {det.desc}</span>
            <span className="k">Customer</span><span>{det.cust}</span>
            <span className="k">Suggested</span><span className="mono">{active.suggested} <span className="muted">({det.reason})</span></span>
            <span className="k">Override</span><span className="muted">Allowed with reason code (logged)</span>
          </div>
        ) : <div className="muted">Scan an HU or pick a task from the queue below.</div>}
        <div style={{ marginTop: 12 }}><button className="btn primary" onClick={confirm}>Confirm Putaway</button></div>
      </div>
      <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>Putaway Queue</h3>
      <DataTable
        exportName="putaway-queue"
        cols={[
          { key: 'hu', label: 'HU', mono: true }, { key: 'sku', label: 'SKU', mono: true },
          { key: 'qty', label: 'Qty', num: true }, { key: 'from', label: 'From' },
          { key: 'suggested', label: 'Suggested Location', mono: true },
          { key: 'priority', label: 'Priority', badge: true }, { key: 'assigned', label: 'Assigned' },
          { key: 'status', label: 'Status', badge: true },
        ]}
        rows={tasks}
        actions={{
          del: false,
          custom: [{ icon: '⟳', title: 'Rescan & re-suggest' }],
          onAction: (a, row) => {
            if (a === 'view') setViewHu(String(row.hu))
            if (a === 'Rescan & re-suggest') rescan(String(row.hu))
          },
        }}
      />

      {viewHu && view && vdet && (
        <Modal title={`Putaway task · ${view.hu}`} onClose={() => setViewHu(null)}>
          <div className="kv">
            <span className="k">HU barcode</span><span className="mono">{view.hu}</span>
            <span className="k">Item</span><span>{vdet.desc}</span>
            <span className="k">Customer</span><span>{vdet.cust}</span>
            <span className="k">Source GRN</span><span className="mono">{vdet.grn}</span>
            <span className="k">Lot / Batch</span><span className="mono">{vdet.lot}</span>
            <span className="k">Quantity</span><span>{view.qty}</span>
            <span className="k">From</span><span>{view.from}</span>
            <span className="k">Suggested bin</span><span className="mono">{view.suggested}</span>
            <span className="k">Why this bin</span><span className="muted">{vdet.reason}</span>
            <span className="k">Priority</span><span><Badge>{view.priority}</Badge></span>
            <span className="k">Assigned to</span><span>{view.assigned}</span>
            <span className="k">Status</span><span><Badge>{view.status}</Badge></span>
          </div>
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={() => { setActiveHu(view.hu); setViewHu(null) }}>Load as active task</button>
            <button className="btn" onClick={() => { setViewHu(null); rescan(view.hu) }}>⟳ Rescan & re-suggest</button>
            <button className="btn" onClick={() => setViewHu(null)}>Close</button>
          </div>
        </Modal>
      )}
    </>
  )
}
