import { useState } from 'react'
import { PageHead, DataTable, Field, CField, Flow, MockNote, Modal } from '../components'
import { TxnModal, TxnFooter, SecTitle } from '../txn'
import { breakbulkOrders } from '../mockData'

const HUS: Record<string, { sku: string; qty: number; uom: string; customer: string }> = {
  'HU000001': { sku: 'ABC001 · Mobile Charger 20W', qty: 100, uom: 'CTN', customer: 'C001' },
  'HU000002': { sku: 'ABC002 · USB Cable Type-C', qty: 150, uom: 'CTN', customer: 'C001' },
  'HU000007': { sku: 'XYZ010 · Surgical Gloves Box', qty: 80, uom: 'BOX', customer: 'C002' },
  'HU000012': { sku: 'XYZ011 · Paracetamol 500mg', qty: 500, uom: 'STRIP', customer: 'C002' },
}

export default function BreakBulk() {
  const [list, setList] = useState([...breakbulkOrders])
  const [show, setShow] = useState(false)
  const [f, setF] = useState({ hu: 'HU000007', split: '', dest: 'Stage for order', notes: '' })
  const [lbl, setLbl] = useState(false)
  const [lf, setLf] = useState({ size: '4 × 6 in (102 × 152 mm)', printer: 'Zebra ZD421 — Dock office', copies: '1', qr: 'Code 128 + QR' })
  const lset = (k: string) => (v: string) => setLf(x => ({ ...x, [k]: v }))
  const hu = HUS[f.hu]
  const add = (status: string) => {
    const n = +f.split || 0
    if (n <= 0) return alert('Split quantity is required')
    if (n >= hu.qty) return alert('Split quantity must be less than source quantity')
    setList(l => [{ id: 'BB0014', customer: hu.customer, sourceHu: f.hu, sku: hu.sku.split(' ')[0], sourceQty: hu.qty, splitQty: n, newHu: status === 'Completed' ? 'HU000102' : '—', date: '2026-06-10', status }, ...l])
    setShow(false); setF({ hu: 'HU000007', split: '', dest: 'Stage for order', notes: '' })
  }
  return (
    <>
      <PageHead title="Break Bulk" sub="Split a Handling Unit — source HU reduced, new HU created, both tracked" actions={<button className="btn primary" onClick={() => setShow(true)}>+ New Break Bulk</button>} />
      <Flow steps={['Scan Source HU', 'Enter Split Qty', 'New HU Generated', 'Print Label', 'Putaway / Stage']} />
      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <h3>Split HU — BB0013</h3>
          <div className="form-grid">
            <Field label="Source HU (scan)" value="HU000007" />
            <Field label="SKU" value="XYZ010 · Surgical Gloves Box" />
            <Field label="Source Qty" value="80 BOX" />
            <Field label="Split Quantity" type="number" value="30" />
            <Field label="Destination" options={['Stage for order SO0020', 'Putaway to new location']} />
          </div>
          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button className="btn primary">Confirm Split → Generate New HU</button>
            <button className="btn" onClick={() => setLbl(true)}>Print New HU Label</button>
          </div>
        </div>
        <div className="card">
          <h3>Result Preview</h3>
          <div className="p-row"><span className="mono">HU000007 (source)</span><b>80 → 50 BOX</b></div>
          <div className="p-row"><span className="mono">HU000101 (new)</span><b>30 BOX</b></div>
          <div className="p-row"><span>Billing</span><span>30 cartons × ₹6 = <b>₹180</b> (auto-added to C002)</span></div>
          <MockNote>split is one atomic ledger transaction — totals always reconcile.</MockNote>
        </div>
      </div>
      <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>Break Bulk History</h3>
      <DataTable cols={[
        { key: 'id', label: 'BB #', mono: true }, { key: 'customer', label: 'Customer', mono: true },
        { key: 'sourceHu', label: 'Source HU', mono: true }, { key: 'sku', label: 'SKU', mono: true },
        { key: 'sourceQty', label: 'Source Qty', num: true }, { key: 'splitQty', label: 'Split Qty', num: true },
        { key: 'newHu', label: 'New HU', mono: true }, { key: 'date', label: 'Date' },
        { key: 'status', label: 'Status', badge: true },
      ]} rows={list} />

      {lbl && (
        <Modal title="Print New HU Label" onClose={() => setLbl(false)}>
          <div className="grid cols-2" style={{ gap: 14, alignItems: 'start' }}>
            <div>
              <div className="kv">
                <span className="k">New HU</span><span className="mono">HU000101</span>
                <span className="k">Source HU</span><span className="mono">HU000007 (80 → 50 BOX)</span>
                <span className="k">Customer</span><span>C002 · XYZ Medical</span>
                <span className="k">SKU</span><span>XYZ010 · Surgical Gloves Box</span>
                <span className="k">Quantity</span><span>30 BOX</span>
                <span className="k">Lot / Batch</span><span className="mono">L250310</span>
                <span className="k">Reference</span><span className="mono">BB0013 · 2026-06-11</span>
                <span className="k">Location</span><span className="mono">Stage — SO0020</span>
              </div>
              <div className="form-grid" style={{ marginTop: 12 }}>
                <CField label="Label size" value={lf.size} onChange={lset('size')}
                  options={['4 × 6 in (102 × 152 mm)', '4 × 4 in (102 × 102 mm)', '2 × 1 in (51 × 25 mm)']} />
                <CField label="Printer" value={lf.printer} onChange={lset('printer')}
                  options={['Zebra ZD421 — Dock office', 'Zebra ZT231 — Packing station', 'TSC TE244 — Kitting unit']} />
                <CField label="Copies" value={lf.copies} onChange={lset('copies')} type="number" />
                <CField label="Barcode type" value={lf.qr} onChange={lset('qr')}
                  options={['Code 128 + QR', 'Code 128 only', 'QR only']} />
              </div>
            </div>
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 16, textAlign: 'center' }}>
              <div style={{ fontWeight: 700 }}>CHINERGY WH01</div>
              <div style={{ fontFamily: 'monospace', fontSize: 28, letterSpacing: 2, margin: '10px 0', background: 'repeating-linear-gradient(90deg,#000 0 2px,#fff 2px 5px)', height: 48 }} />
              <div className="mono" style={{ fontSize: 16 }}>HU000101</div>
              <div className="muted" style={{ fontSize: 11.5, marginTop: 6 }}>
                C002 · XYZ010 · Lot L250310 · 30 BOX<br />BB0013 (ex HU000007) · 2026-06-11
              </div>
            </div>
          </div>
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={() => { alert(`${lf.copies} label(s) sent to ${lf.printer.split(' — ')[0]} (${lf.size}, ${lf.qr}).`); setLbl(false) }}>Print</button>
            <button className="btn" onClick={() => setLbl(false)}>Cancel</button>
          </div>
        </Modal>
      )}

      {show && (
        <TxnModal ico="tool" title="New Break Bulk" onClose={() => setShow(false)}
          footer={<TxnFooter onClose={() => setShow(false)} onDraft={() => add('In Progress')} onPost={() => add('Completed')} postLabel="Confirm Split → Generate New HU" />}>
          <SecTitle>Source handling unit</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <CField label="Source HU (scan or select) *" value={f.hu} onChange={v => setF(s2 => ({ ...s2, hu: v }))} options={Object.keys(HUS)} />
            <div className="field"><label>SKU (auto)</label><input value={hu.sku} disabled /></div>
            <div className="field"><label>Source qty (auto)</label><input value={`${hu.qty} ${hu.uom}`} disabled /></div>
            <div className="field"><label>Customer (auto)</label><input value={hu.customer} disabled /></div>
          </div>
          <SecTitle>Split details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <CField label="Split quantity *" value={f.split} onChange={v => setF(s2 => ({ ...s2, split: v }))} type="number" />
            <div className="field"><label>New HU (auto)</label><input value="HU000102" disabled /></div>
            <CField label="Destination" value={f.dest} onChange={v => setF(s2 => ({ ...s2, dest: v }))}
              options={['Stage for order', 'Putaway to new location', 'Kitting station', 'Return to customer']} />
            <div className="field"><label>Billing (auto)</label><input value={`${+f.split || 0} cartons × ₹6 = ₹${(+f.split || 0) * 6}`} disabled /></div>
          </div>
          <div className="field">
            <label>Notes</label>
            <textarea rows={2} value={f.notes} onChange={e => setF(s2 => ({ ...s2, notes: e.target.value }))} placeholder="Reason, handling instructions…" />
          </div>
          <div className="note" style={{ marginTop: 12 }}>Split is one atomic ledger transaction — source HU reduced, new HU created, totals always reconcile. New HU label prints on confirm.</div>
        </TxnModal>
      )}
    </>
  )
}
