import { useState } from 'react'
import { PageHead, DataTable, ScanBox, Flow, MockNote, Modal, Badge, CField, Icon } from '../components'
import { TxnHistoryModal } from '../masterTools'
import { packing } from '../mockData'

const PACK_HISTORY = [
  { date: '2026-06-10', id: 'PK0027', so: 'SO0019', customer: 'C001 · ABC Electronics', cartons: 5, weight: '12.4 kg', packedBy: 'Packer 2', slip: 'PS0019', status: 'Ready for Dispatch' },
  { date: '2026-06-11', id: 'PK0028', so: 'SO0021', customer: 'C001 · ABC Electronics', cartons: 0, weight: '—', packedBy: '—', slip: '—', status: 'Awaiting Pick' },
  { date: '2026-06-04', id: 'PK0026', so: 'SO0016', customer: 'C002 · XYZ Medical', cartons: 8, weight: '21.0 kg', packedBy: 'Packer 1', slip: 'PS0016', status: 'Dispatched' },
  { date: '2026-06-02', id: 'PK0025', so: 'SO0015', customer: 'C003 · Sunrise Foods', cartons: 3, weight: '15.6 kg', packedBy: 'Packer 2', slip: 'PS0015', status: 'Delivered' },
  { date: '2026-05-27', id: 'PK0024', so: 'SO0013', customer: 'C001 · ABC Electronics', cartons: 11, weight: '28.3 kg', packedBy: 'Packer 1', slip: 'PS0013', status: 'Delivered' },
]

export default function Packing() {
  const [list, setList] = useState([...packing])
  const [viewRow, setViewRow] = useState<Record<string, any> | null>(null)
  const [editRow, setEditRow] = useState<Record<string, any> | null>(null)
  const [hist, setHist] = useState(false)
  const [ef, setEf] = useState({ cartons: '', weight: '', packedBy: '' })
  const saveEdit = () => {
    if (!editRow) return
    setList(l => l.map(x => (x.id === editRow.id ? { ...x, cartons: +ef.cartons || 0, weight: ef.weight || '—', packedBy: ef.packedBy } : x)))
    setEditRow(null)
  }
  const onAction = (a: string, row: Record<string, any>) => {
    if (a === 'view') setViewRow(row)
    if (a === 'Edit') {
      if (['Dispatched', 'Delivered'].includes(String(row.status))) return alert('Already dispatched — packing details are locked. Use Returns for corrections.')
      setEf({ cartons: String(row.cartons), weight: String(row.weight), packedBy: String(row.packedBy) }); setEditRow(row)
    }
    if (a === 'delete') {
      if (String(row.status) === 'Ready for Dispatch') return alert('Carton is sealed & slip printed — void the packing slip first (supervisor) before deleting.')
      if (['Dispatched', 'Delivered'].includes(String(row.status))) return alert('Already dispatched — cannot delete.')
      if (window.confirm(`Delete ${row.id}? Picked items return to the packing buffer.`)) setList(l => l.filter(x => x.id !== row.id))
    }
  }
  return (
    <>
      <PageHead title="Packing" sub="Scan order → scan each item → system validates vs SO → packing slip printed" />
      <Flow steps={['Scan Order', 'Scan Items', 'Validate', 'Packing Slip', 'Ready for Dispatch']} current={1} />
      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <ScanBox label="Scan Order / Pick List" placeholder="SO0021" />
        <ScanBox label="Scan Item (SKU EAN)" placeholder="8901234567890" />
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Validation — SO0021</h3>
        <div className="p-row"><span className="mono">ABC001 · Charger</span><span>200 / 200 scanned <span className="badge green">OK</span></span></div>
        <div className="p-row"><span className="mono">ABC002 · USB Cable</span><span>74 / 120 scanned <span className="badge amber">In Progress</span></span></div>
        <div className="p-row"><span>Wrong item scan</span><span className="badge red">Rejected with beep + log</span></div>
        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <button className="btn primary" disabled>Complete Packing (blocked — qty mismatch)</button>
          <button className="btn">Print Packing Slip</button>
        </div>
      </div>
      <MockNote>cartonization (suggested box size by volume/weight) is a V2 enhancement.</MockNote>
      <div className="toolbar">
        <span style={{ flex: 1 }} />
        <button className="btn" onClick={() => setHist(true)}>⟲ View previous packings</button>
      </div>
      <DataTable
        exportName="packing"
        cols={[
          { key: 'id', label: 'Pack #', mono: true }, { key: 'so', label: 'SO', mono: true },
          { key: 'cartons', label: 'Cartons', num: true }, { key: 'weight', label: 'Weight', num: true },
          { key: 'packedBy', label: 'Packed By' }, { key: 'slip', label: 'Packing Slip', mono: true },
          { key: 'status', label: 'Status', badge: true },
        ]}
        rows={list}
        actions={{ custom: [{ icon: '✎', title: 'Edit' }], onAction }}
      />

      {viewRow && (
        <Modal title={`Packing · ${viewRow.id}`} onClose={() => setViewRow(null)}>
          <div className="so-tiles">
            <div className="so-tile"><small>Cartons</small><b>{viewRow.cartons}</b></div>
            <div className="so-tile"><small>Weight</small><b>{viewRow.weight}</b></div>
            <div className="so-tile"><small>Slip</small><b className="mono">{viewRow.slip}</b></div>
            <div className="so-tile"><small>Status</small><b><Badge>{String(viewRow.status)}</Badge></b></div>
          </div>
          <div className="so-sec">
            <h4><Icon name="box" size={14} /> Details</h4>
            <div className="so-row"><span>Sales order</span><b className="mono">{viewRow.so}</b></div>
            <div className="so-row"><span>Packed by</span><b>{viewRow.packedBy}</b></div>
            <div className="so-row"><span>Validation</span><span>Item-level scan vs SO — wrong scans rejected</span></div>
            <div className="so-row"><span>Next step</span><span>{viewRow.status === 'Ready for Dispatch' ? 'Assign to dispatch order' : 'Waiting for pick completion'}</span></div>
          </div>
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            {!['Dispatched', 'Delivered'].includes(String(viewRow.status)) && (
              <button className="btn primary" onClick={() => { setEf({ cartons: String(viewRow.cartons), weight: String(viewRow.weight), packedBy: String(viewRow.packedBy) }); setEditRow(viewRow); setViewRow(null) }}>✎ Edit</button>
            )}
            <button className="btn" onClick={() => setViewRow(null)}>Close</button>
          </div>
        </Modal>
      )}

      {editRow && (
        <Modal title={`Edit packing · ${editRow.id}`} onClose={() => setEditRow(null)}>
          <div className="form-grid">
            <CField label="Cartons" value={ef.cartons} onChange={v => setEf(x => ({ ...x, cartons: v }))} type="number" />
            <CField label="Weight" value={ef.weight} onChange={v => setEf(x => ({ ...x, weight: v }))} placeholder="12.4 kg" />
            <CField label="Packed by" value={ef.packedBy} onChange={v => setEf(x => ({ ...x, packedBy: v }))}
              options={['Packer 1', 'Packer 2', 'Operator 1', 'Operator 2']} />
          </div>
          <div className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>Item quantities are fixed by scan validation — only carton/weight/packer info can be corrected here.</div>
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={saveEdit}>Save</button>
            <button className="btn" onClick={() => setEditRow(null)}>Cancel</button>
          </div>
        </Modal>
      )}

      {hist && (
        <TxnHistoryModal
          title="Previous packings"
          onClose={() => setHist(false)}
          tabs={[{
            label: 'Packings',
            cols: [
              { key: 'date', label: 'Date', mono: true }, { key: 'id', label: 'Pack #', mono: true },
              { key: 'so', label: 'SO', mono: true }, { key: 'customer', label: 'Customer' },
              { key: 'cartons', label: 'Cartons', num: true }, { key: 'weight', label: 'Weight', num: true },
              { key: 'packedBy', label: 'Packed By' }, { key: 'slip', label: 'Slip', mono: true },
              { key: 'status', label: 'Status', badge: true },
            ],
            rows: PACK_HISTORY,
          }]}
        />
      )}
    </>
  )
}
