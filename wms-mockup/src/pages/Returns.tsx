import { useState } from 'react'
import { PageHead, DataTable, CField, Field, Stat, MultiFileUpload } from '../components'
import { TxnHistoryModal } from '../masterTools'
import { TxnModal, TxnFooter, SecTitle, LineItems } from '../txn'

type Rma = { id: string; customer: string; origin: string; item: string; qty: number; reason: string; stage: string; disposition: string }
const seedRmas: Rma[] = [
  { id: 'RMA0006', customer: 'C002 · XYZ Medical', origin: 'SO0017', item: 'XYZ011 · Paracetamol', qty: 200, reason: 'Damaged in transit', stage: 'Inspection', disposition: '—' },
  { id: 'RMA0005', customer: 'C001 · ABC Electronics', origin: 'SO0019', item: 'ABC001 · Charger', qty: 15, reason: 'Wrong item shipped', stage: 'Closed', disposition: 'Restock' },
  { id: 'RMA0004', customer: 'C003 · Sunrise Foods', origin: 'SO0018', item: 'SUN005 · Rice 5kg', qty: 8, reason: 'Expired on arrival', stage: 'Closed', disposition: 'Scrap' },
]

export default function Returns() {
  const [list, setList] = useState(seedRmas)
  const [hist, setHist] = useState(false)
  const [show, setShow] = useState(false)
  const [f, setF] = useState({ customer: 'C001 · ABC Electronics', origin: 'SO0021', reason: 'Damaged in transit', notes: '' })
  const set = (k: string) => (v: string) => setF(s => ({ ...s, [k]: v }))
  const add = (stage: string) => {
    setList(l => [{ id: 'RMA0007', customer: f.customer, origin: f.origin, item: 'per lines', qty: 0, reason: f.reason, stage, disposition: '—' }, ...l])
    setShow(false)
  }
  const dispose = (row: Rma, d: string) =>
    setList(l => l.map(r => (r === row ? { ...r, disposition: d, stage: 'Closed' } : r)))
  return (
    <>
      <PageHead
        title="Returns / RMA"
        sub="Returns land in the quarantine bin → inspection → Restock / Scrap / Return-to-vendor. Handling fee bills automatically"
        actions={<><button className="btn" onClick={() => setHist(true)}>⟲ View previous returns</button><button className="btn primary" onClick={() => setShow(true)}>+ New RMA</button></>}
      />
      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        <Stat label="Open RMAs" value="1" delta="in inspection" />
        <Stat label="Units in quarantine" value="200" />
        <Stat label="Restocked (MTD)" value="15" delta="▲ back to available" up />
        <Stat label="Scrapped (MTD)" value="8" delta="write-off approved" />
      </div>

      <DataTable
        exportName="rmas"
        cols={[
          { key: 'id', label: 'RMA #', mono: true }, { key: 'customer', label: 'Customer' },
          { key: 'origin', label: 'Original SO', mono: true }, { key: 'item', label: 'Item' },
          { key: 'qty', label: 'Qty', num: true }, { key: 'reason', label: 'Reason code' },
          { key: 'stage', label: 'Stage', badge: true }, { key: 'disposition', label: 'Disposition' },
        ]}
        rows={list}
        actions={{
          del: false,
          custom: [
            { icon: '♻️', title: 'Disposition: Restock' },
            { icon: '🗑', title: 'Disposition: Scrap' },
            { icon: '↩️', title: 'Disposition: Return to vendor' },
          ],
          onAction: (a, row) => {
            const r = row as Rma
            if (r.stage !== 'Inspection') return alert('Disposition applies only to RMAs in Inspection')
            if (a.includes('Restock')) dispose(r, 'Restock')
            if (a.includes('Scrap')) dispose(r, 'Scrap')
            if (a.includes('vendor')) dispose(r, 'RTV')
          },
        }}
      />
      <div className="note" style={{ marginTop: 14 }}>
        Restock moves qty from Quarantine → Available (FEFO lot retained). Scrap raises a write-off needing maker-checker approval. RTV creates an outbound to the supplier.
      </div>

      {show && (
        <TxnModal ico="repeat" title="New RMA (customer return)" onClose={() => setShow(false)}
          footer={<TxnFooter onClose={() => setShow(false)} onDraft={() => add('Requested')} onPost={() => add('Inspection')} postLabel="Receive into quarantine" />}>
          <SecTitle>Return details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="field"><label>Reference no.</label><input value="RMA0007" disabled /></div>
            <CField label="Customer *" value={f.customer} onChange={set('customer')}
              options={['C001 · ABC Electronics', 'C002 · XYZ Medical', 'C003 · Sunrise Foods']} />
            <CField label="Original SO / Invoice *" value={f.origin} onChange={set('origin')}
              options={['SO0021', 'SO0019', 'SO0018', 'SO0017', 'No reference (blind return)']} />
            <CField label="Reason code *" value={f.reason} onChange={set('reason')}
              options={['Damaged in transit', 'Wrong item shipped', 'Expired on arrival', 'Customer rejection', 'Recall']} />
            <div className="field"><label>Quarantine bin (auto)</label><input value="WH01-QRT-01" disabled /></div>
            <div className="field"><label>Handling fee (auto)</label><input value="per rate card → billing" disabled /></div>
          </div>
          <SecTitle>Returned lines</SecTitle>
          <LineItems simple />
          <SecTitle>Receipt details</SecTitle>
          <div className="form-grid" style={{ marginTop: 4 }}>
            <Field label="Return received date *" type="date" />
            <Field label="Received via" options={['Courier', 'Customer drop-off', 'Reverse pickup', 'Driver return']} />
            <Field label="Condition on arrival *" options={['Sellable', 'Damaged', 'Expired', 'Tampered seal']} />
            <Field label="Customer contact" placeholder="Name / phone for queries" />
            <Field label="Credit note required" options={['Yes', 'No', 'Decide after inspection']} />
            <Field label="Quarantine bin (auto)" value="WH01-QRT-01" disabled />
          </div>
          <div style={{ marginTop: 12 }}>
            <MultiFileUpload label="Photos & documents — damage photos, debit note, courier slip" />
          </div>
          <div className="field" style={{ marginTop: 10 }}>
            <label>Notes</label>
            <textarea rows={2} value={f.notes} onChange={e => setF(s => ({ ...s, notes: e.target.value }))} />
          </div>
        </TxnModal>
      )}
      {hist && (
        <TxnHistoryModal
          title="Previous returns (RMA)"
          onClose={() => setHist(false)}
          tabs={[{
            label: 'Returns',
            cols: [
              { key: 'date', label: 'Date', mono: true }, { key: 'id', label: 'RMA #', mono: true },
              { key: 'customer', label: 'Customer' }, { key: 'origin', label: 'Origin SO', mono: true },
              { key: 'item', label: 'Item' }, { key: 'qty', label: 'Qty', num: true },
              { key: 'reason', label: 'Reason' }, { key: 'stage', label: 'Stage', badge: true },
              { key: 'disposition', label: 'Disposition' },
            ],
            rows: [
              { date: '2026-06-10', id: 'RMA0006', customer: 'C002 · XYZ Medical', origin: 'SO0017', item: 'XYZ011 · Paracetamol', qty: 200, reason: 'Damaged in transit', stage: 'Inspection', disposition: '—' },
              { date: '2026-06-06', id: 'RMA0005', customer: 'C001 · ABC Electronics', origin: 'SO0019', item: 'ABC001 · Charger', qty: 15, reason: 'Wrong item shipped', stage: 'Closed', disposition: 'Restock' },
              { date: '2026-06-02', id: 'RMA0004', customer: 'C003 · Sunrise Foods', origin: 'SO0018', item: 'SUN005 · Rice 5kg', qty: 8, reason: 'Expired on arrival', stage: 'Closed', disposition: 'Scrap' },
              { date: '2026-05-25', id: 'RMA0003', customer: 'C001 · ABC Electronics', origin: 'SO0012', item: 'ABC002 · USB Cable', qty: 40, reason: 'Customer rejection', stage: 'Closed', disposition: 'Return to customer' },
              { date: '2026-05-18', id: 'RMA0002', customer: 'C002 · XYZ Medical', origin: 'SO0010', item: 'XYZ010 · Gloves Box', qty: 12, reason: 'Short shelf life', stage: 'Closed', disposition: 'Restock (FEFO front)' },
            ],
          }]}
        />
      )}
    </>
  )
}
