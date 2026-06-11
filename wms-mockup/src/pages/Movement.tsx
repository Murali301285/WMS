import { useState } from 'react'
import { PageHead, DataTable, ScanBox, Flow, SearchSelect } from '../components'
import { movements } from '../mockData'

export default function Movement() {
  const [log, setLog] = useState([...movements])
  const [qty, setQty] = useState('150')
  const [reason, setReason] = useState('Re-slotting')
  const HU_QTY = 150 // qty on the scanned HU (mock — from HU000002)
  const confirm = () => {
    const n = +qty || 0
    if (n <= 0) return alert('Enter the quantity to move')
    if (n > HU_QTY) return alert(`Only ${HU_QTY} units are on this HU — cannot move ${n}.`)
    const partial = n < HU_QTY
    setLog(l => [{
      id: 'MV0092', hu: 'HU000002', sku: 'ABC002', qty: HU_QTY, moved: n,
      from: 'WH01-A01-01-02', to: 'WH01-A01-02-01', by: 'Lakshmi R',
      at: '2026-06-11 ' + new Date().toTimeString().slice(0, 5), reason,
    }, ...l])
    alert(partial
      ? `Partial move: ${n} of ${HU_QTY} units moved — a child HU was split off at the destination; ${HU_QTY - n} remain on HU000002.`
      : `Full HU moved (${n} units). Inventory & bin occupancy updated, audit logged.`)
  }
  return (
    <>
      <PageHead title="Internal Movement" sub="Scan HU → scan source → scan destination; every move appended to the audit trail" />
      <Flow steps={['Scan HU', 'Scan Source Location', 'Scan Destination', 'Inventory Updated']} />
      <div className="grid cols-3" style={{ marginBottom: 16 }}>
        <ScanBox label="1 · Handling Unit" placeholder="HU000002" />
        <ScanBox label="2 · Source Location" placeholder="WH01-A01-01-02" />
        <ScanBox label="3 · Destination" placeholder="WH01-A01-02-01" />
      </div>
      <div className="toolbar" style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ width: 170 }}>
          <label>Qty to move (on HU: {HU_QTY})</label>
          <input type="number" value={qty} onChange={e => setQty(e.target.value)} />
        </div>
        <div className="field" style={{ width: 220 }}>
          <label>Reason</label>
          <SearchSelect className="sm" value={reason} onChange={setReason}
            options={['Re-slotting', 'Consolidation', 'Damage segregation', 'Customer request', 'Count correction']} />
        </div>
        <button className="btn primary" onClick={confirm}>Confirm Move</button>
        <span className="muted" style={{ fontSize: 12, paddingBottom: 8 }}>Moving less than the full HU splits a child HU at the destination.</span>
      </div>
      <h3 style={{ fontSize: 14.5, margin: '14px 0 10px' }}>Movement Log (Audit Trail)</h3>
      <DataTable
        exportName="movements"
        cols={[
          { key: 'id', label: 'Move #', mono: true }, { key: 'hu', label: 'HU', mono: true },
          { key: 'sku', label: 'SKU', mono: true }, { key: 'qty', label: 'HU qty', num: true },
          { key: 'moved', label: 'Qty moved', num: true }, { key: 'from', label: 'From', mono: true },
          { key: 'to', label: 'To', mono: true }, { key: 'by', label: 'By' },
          { key: 'at', label: 'Timestamp' }, { key: 'reason', label: 'Reason' },
        ]} rows={log} />
    </>
  )
}
