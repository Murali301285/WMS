import { useState } from 'react'
import { PageHead, DataTable, CField, Field, Stat, Icon, MultiFileUpload } from '../components'
import { TxnModal, TxnFooter, SecTitle } from '../txn'

const seedQueue = [
  { grn: 'GRN0042', sku: 'XYZ010 · Surgical Gloves', lot: 'L250310', sample: '8 of 792', rule: 'AQL 2.5 — pharma client', result: 'Pending' },
  { grn: 'GRN0043', sku: 'SUN005 · Basmati Rice 5kg', lot: 'F260102', sample: '5 of 520', rule: 'Visual + weight check', result: 'Pending' },
]
const seedHolds = [
  { id: 'HLD-0009', hu: 'HU000016', sku: 'XYZ010', qty: 60, state: 'QC-Hold', reason: 'Awaiting sampling result', by: 'System (GRN rule)', date: '2026-06-10' },
  { id: 'HLD-0008', hu: 'HU000009', sku: 'ABC001', qty: 12, state: 'Damaged', reason: 'Forklift impact — cartons crushed', by: 'Operator 2', date: '2026-06-09' },
  { id: 'HLD-0007', hu: 'HU000005', sku: 'XYZ011', qty: 200, state: 'Quarantine', reason: 'RMA0006 return — inspection pending', by: 'Lakshmi R', date: '2026-06-08' },
  { id: 'HLD-0006', hu: '— (bin)', sku: 'WH01-B01-01-02', qty: 0, state: 'Blocked', reason: 'Rack repair scheduled', by: 'Lakshmi R', date: '2026-06-07' },
]

export default function Qc() {
  const [queue, setQueue] = useState(seedQueue)
  const [holds, setHolds] = useState(seedHolds)
  const [show, setShow] = useState(false)
  const [f, setF] = useState({ hu: 'HU000012', state: 'QC-Hold', reason: '', qty: '', lot: '', inspector: 'Lakshmi R', review: '' })
  const set = (k: string) => (v: string) => setF(s => ({ ...s, [k]: v }))
  const decide = (row: typeof seedQueue[0], ok: boolean) =>
    setQueue(q => q.map(r => (r === row ? { ...r, result: ok ? 'Released' : 'Quarantine' } : r)))
  const apply = () => {
    if (!f.reason) return alert('Reason is required')
    setHolds(h => [{ id: 'HLD-0010', hu: f.hu, sku: 'auto', qty: 0, state: f.state, reason: f.reason, by: 'Lakshmi R', date: '2026-06-10' }, ...h])
    setShow(false); setF({ hu: 'HU000012', state: 'QC-Hold', reason: '', qty: '', lot: '', inspector: 'Lakshmi R', review: '' })
  }
  return (
    <>
      <PageHead
        title="QC & Holds"
        sub="Held stock is never pickable — states: QC-Hold, Quarantine, Damaged, Blocked. Release needs a reason; everything is ledger-logged"
        actions={<button className="btn primary" onClick={() => setShow(true)}>+ Apply hold</button>}
      />
      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        <Stat label="Units on hold" value="272" delta="▼ not available to pick" />
        <Stat label="In quarantine" value="200" />
        <Stat label="Damaged (pending write-off)" value="12" delta="needs maker-checker approval" />
        <Stat label="Blocked bins" value="1" />
      </div>

      <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>QC inspection queue (GRN sampling)</h3>
      <div className="table-wrap" style={{ marginBottom: 18 }}>
        <table>
          <thead><tr><th>GRN</th><th>SKU</th><th>Lot</th><th>Sample</th><th>Rule</th><th>Result</th><th>Decision</th></tr></thead>
          <tbody>
            {queue.map(r => (
              <tr key={r.grn}>
                <td className="mono">{r.grn}</td><td>{r.sku}</td><td className="mono">{r.lot}</td>
                <td>{r.sample}</td><td className="muted">{r.rule}</td>
                <td><span className={`badge ${r.result === 'Released' ? 'green' : r.result === 'Quarantine' ? 'red' : 'amber'}`}>{r.result}</span></td>
                <td>
                  {r.result === 'Pending' ? (
                    <span style={{ display: 'inline-flex', gap: 6 }}>
                      <button className="btn sm" onClick={() => decide(r, true)}>✓ Accept</button>
                      <button className="btn sm danger" onClick={() => decide(r, false)}>✗ Reject</button>
                    </span>
                  ) : <span className="muted" style={{ fontSize: 12 }}>decided</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>Holds register</h3>
      <DataTable
        exportName="holds"
        cols={[
          { key: 'id', label: 'Hold #', mono: true }, { key: 'hu', label: 'HU / Bin', mono: true },
          { key: 'sku', label: 'SKU', mono: true }, { key: 'qty', label: 'Qty', num: true },
          { key: 'state', label: 'State', badge: true }, { key: 'reason', label: 'Reason' },
          { key: 'by', label: 'Placed by' }, { key: 'date', label: 'Date' },
        ]}
        rows={holds}
        actions={{
          del: false,
          custom: [{ icon: '🔓', title: 'Release hold' }],
          onAction: (a, row) => {
            if (a === 'Release hold') setHolds(h => h.map(r => (r === row ? { ...r, state: 'Released', reason: r.reason + ' · released by Lakshmi R' } : r)))
          },
        }}
      />

      {show && (
        <TxnModal ico="shield" title="Apply hold" onClose={() => setShow(false)}
          footer={<TxnFooter onClose={() => setShow(false)} onPost={apply} postLabel="Apply hold" />}>
          <SecTitle>Hold details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <CField label="HU / Bin *" value={f.hu} onChange={set('hu')}
              options={['HU000012', 'HU000007', 'HU000002', 'WH01-A01-02-01 (bin)', 'WH01-B02-03-04 (bin)']} />
            <CField label="State *" value={f.state} onChange={set('state')}
              options={['QC-Hold', 'Quarantine', 'Damaged', 'Blocked']} />
            <CField label="Qty on hold *" value={f.qty} onChange={set('qty')} type="number" />
            <CField label="Lot / Serial" value={f.lot} onChange={set('lot')} placeholder="L250415 / SN…" />
            <CField label="Inspector" value={f.inspector} onChange={set('inspector')}
              options={['Lakshmi R', 'Operator 1', 'Operator 2', 'QC Team']} />
            <CField label="Review by (date)" value={f.review} onChange={set('review')} type="date" />
          </div>
          <div className="field">
            <label>Reason *</label>
            <textarea rows={2} value={f.reason} onChange={e => setF(s => ({ ...s, reason: e.target.value }))}
              placeholder="e.g. customer recall, pending inspection, rack repair…" />
          </div>
          <div style={{ marginTop: 12 }}>
            <MultiFileUpload label="Evidence — photos & supporting documents" />
          </div>
          <div className="note" style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
            <Icon name="alert" size={14} /> Held quantity is excluded from available stock immediately; release is audit-logged.
          </div>
        </TxnModal>
      )}
    </>
  )
}
