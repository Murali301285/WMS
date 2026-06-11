import { useState } from 'react'
import { PageHead, DataTable, CField, ScanBox, Flow, MockNote, Modal, Badge, Icon } from '../components'
import { TxnModal, TxnFooter, SecTitle } from '../txn'
import { TxnHistoryModal } from '../masterTools'
import { pickLists, pickTasks } from '../mockData'

export default function Picking() {
  const [list, setList] = useState([...pickLists])
  const [show, setShow] = useState(false)
  const [f, setF] = useState({ so: 'SO0020 · XYZ Medical (Allocated)', zone: 'Auto (by item location)', picker: 'Auto-assign', alloc: 'FEFO (expiry first)', wave: 'Single order' })
  const gen = () => {
    setList(l => [{ id: 'PL0035', so: f.so.split(' ')[0], picker: f.picker === 'Auto-assign' ? '—' : f.picker, lines: 1, picked: 0, status: 'Open', zone: f.zone.startsWith('Auto') ? 'B' : f.zone }, ...l])
    setShow(false)
  }
  const [viewPl, setViewPl] = useState<Record<string, any> | null>(null)
  const [hist, setHist] = useState(false)
  const [editPl, setEditPl] = useState<Record<string, any> | null>(null)
  const [ef, setEf] = useState({ picker: '', zone: '' })
  const saveEdit = () => {
    if (!editPl) return
    setList(l => l.map(x => (x.id === editPl.id ? { ...x, picker: ef.picker, zone: ef.zone, status: ef.picker === '—' ? x.status : x.status === 'Open' ? 'In Progress' : x.status } : x)))
    setEditPl(null)
  }
  const onAction = (a: string, row: Record<string, any>) => {
    if (a === 'view') setViewPl(row)
    if (a === 'Edit (reassign)') {
      if (row.status === 'Completed') return alert('Completed pick lists cannot be edited.')
      setEf({ picker: String(row.picker), zone: String(row.zone) }); setEditPl(row)
    }
    if (a === 'delete') {
      if (row.status === 'Completed') return alert('Completed pick lists cannot be deleted — stock has already moved to packing.')
      if (+row.picked > 0) return alert(`${row.picked} line(s) already picked — return the goods to bins (re-stock) before cancelling this pick list.`)
      if (window.confirm(`Cancel ${row.id}? Reserved stock will be released back to available.`))
        setList(l => l.filter(x => x.id !== row.id))
    }
  }
  return (
    <>
      <PageHead title="Picking" sub="System-generated pick lists; picker scans location → HU → confirms qty" actions={<><button className="btn" onClick={() => setHist(true)}>⟲ View previous pick lists</button><button className="btn primary" onClick={() => setShow(true)}>Generate Pick Lists</button></>} />
      <Flow steps={['Pick List', 'Scan Location', 'Scan HU', 'Confirm Qty', 'To Packing']} current={2} />
      <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>Pick Lists</h3>
      <DataTable exportName="pick-lists" cols={[
        { key: 'id', label: 'Pick List', mono: true }, { key: 'so', label: 'SO', mono: true },
        { key: 'picker', label: 'Picker' }, { key: 'zone', label: 'Zone' },
        { key: 'lines', label: 'Lines', num: true }, { key: 'picked', label: 'Picked', num: true },
        { key: 'status', label: 'Status', badge: true },
      ]} rows={list}
        actions={{ custom: [{ icon: '✎', title: 'Edit (reassign)' }], onAction }} />
      <h3 style={{ fontSize: 14.5, margin: '18px 0 10px' }}>PL0034 — Line Detail (SO0021)</h3>
      <DataTable cols={[
        { key: 'line', label: '#', num: true }, { key: 'location', label: 'Location', mono: true },
        { key: 'hu', label: 'HU', mono: true }, { key: 'sku', label: 'SKU', mono: true },
        { key: 'desc', label: 'Description' }, { key: 'qty', label: 'Required', num: true },
        { key: 'picked', label: 'Picked', num: true }, { key: 'status', label: 'Status', badge: true },
      ]} rows={pickTasks} />
      <div className="grid cols-2" style={{ marginTop: 16 }}>
        <ScanBox label="Scan Location (line 2)" placeholder="WH01-A01-01-02" />
        <ScanBox label="Scan HU" placeholder="HU000002" />
      </div>
      <MockNote>route optimized by zone/aisle sequence; short-pick triggers supervisor alert + re-allocation.</MockNote>

      {hist && (
        <TxnHistoryModal
          title="Previous pick lists"
          onClose={() => setHist(false)}
          tabs={[{
            label: 'Pick lists',
            cols: [
              { key: 'date', label: 'Date', mono: true }, { key: 'id', label: 'Pick List', mono: true },
              { key: 'so', label: 'SO', mono: true }, { key: 'picker', label: 'Picker' },
              { key: 'zone', label: 'Zone' }, { key: 'lines', label: 'Lines', num: true },
              { key: 'picked', label: 'Picked', num: true }, { key: 'status', label: 'Status', badge: true },
            ],
            rows: [
              { date: '2026-06-10', ...list.find(x => x.id === 'PL0034') ?? {} },
              { date: '2026-06-11', ...list.find(x => x.id === 'PL0033') ?? {} },
              { date: '2026-06-09', ...list.find(x => x.id === 'PL0032') ?? {} },
              { date: '2026-06-02', id: 'PL0031', so: 'SO0015', picker: 'Operator 2', zone: 'B', lines: 2, picked: 2, status: 'Completed' },
              { date: '2026-05-26', id: 'PL0030', so: 'SO0013', picker: 'Operator 1', zone: 'A', lines: 1, picked: 1, status: 'Completed' },
            ],
          }]}
        />
      )}

      {viewPl && (() => {
        const pct = Math.round((+viewPl.picked / Math.max(1, +viewPl.lines)) * 100)
        return (
          <Modal title={`Pick list · ${viewPl.id}`} onClose={() => setViewPl(null)}>
            <div className="so-tiles" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              <div className="so-tile"><small>Lines</small><b>{viewPl.lines}</b></div>
              <div className="so-tile"><small>Picked</small><b>{viewPl.picked}</b></div>
              <div className="so-tile"><small>Progress</small><b>{pct}%</b></div>
              <div className="so-tile"><small>Status</small><b><Badge>{String(viewPl.status)}</Badge></b></div>
            </div>
            <div className="so-sec">
              <h4><Icon name="cart" size={14} /> Details</h4>
              <div className="so-row"><span>Sales order</span><b className="mono">{viewPl.so}</b></div>
              <div className="so-row"><span>Picker</span><b>{viewPl.picker}</b></div>
              <div className="so-row"><span>Zone</span><span>{viewPl.zone}</span></div>
              <div className="so-row"><span>Allocation</span><span>FEFO — HUs reserved at generation</span></div>
              <div className="so-row"><span>Route</span><span>Optimised by aisle sequence</span></div>
            </div>
            <div className="bar-track" style={{ marginTop: 12 }}><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
            <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
              {viewPl.status !== 'Completed' && <button className="btn primary" onClick={() => { setEf({ picker: String(viewPl.picker), zone: String(viewPl.zone) }); setEditPl(viewPl); setViewPl(null) }}>✎ Edit (reassign)</button>}
              <button className="btn" onClick={() => setViewPl(null)}>Close</button>
            </div>
          </Modal>
        )
      })()}

      {editPl && (
        <Modal title={`Edit pick list · ${editPl.id}`} onClose={() => setEditPl(null)}>
          <div className="form-grid">
            <CField label="Picker" value={ef.picker} onChange={v => setEf(x => ({ ...x, picker: v }))}
              options={['—', 'Operator 1', 'Operator 2', 'Operator 3']} />
            <CField label="Zone" value={ef.zone} onChange={v => setEf(x => ({ ...x, zone: v }))} options={['A', 'B']} />
          </div>
          <div className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>Only assignment can change — picked lines and reserved HUs stay locked to the order.</div>
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={saveEdit}>Save</button>
            <button className="btn" onClick={() => setEditPl(null)}>Cancel</button>
          </div>
        </Modal>
      )}

      {show && (
        <TxnModal ico="cart" title="Generate Pick Lists" onClose={() => setShow(false)}
          footer={<TxnFooter onClose={() => setShow(false)} onPost={gen} postLabel="Generate Pick List" />}>
          <SecTitle>Source orders</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <CField label="Sales order *" value={f.so} onChange={v => setF(s2 => ({ ...s2, so: v }))}
              options={['SO0020 · XYZ Medical (Allocated)', 'SO0021 · ABC Electronics (Picking)', 'All allocated orders (wave)']} />
            <CField label="Wave" value={f.wave} onChange={v => setF(s2 => ({ ...s2, wave: v }))}
              options={['Single order', 'Batch by customer', 'Batch by zone', 'Batch by carrier cut-off']} />
            <CField label="Zone" value={f.zone} onChange={v => setF(s2 => ({ ...s2, zone: v }))}
              options={['Auto (by item location)', 'A', 'B']} />
            <CField label="Assign picker" value={f.picker} onChange={v => setF(s2 => ({ ...s2, picker: v }))}
              options={['Auto-assign', 'Operator 1', 'Operator 2', 'Operator 3']} />
            <CField label="Allocation rule" value={f.alloc} onChange={v => setF(s2 => ({ ...s2, alloc: v }))}
              options={['FEFO (expiry first)', 'FIFO', 'Nearest location']} />
            <div className="field"><label>Reference no.</label><input value="PL0035 (auto)" disabled /></div>
          </div>
          <SecTitle>Options</SecTitle>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 8, cursor: 'pointer' }}>
            <input type="checkbox" defaultChecked /> Reserve stock on generation (available = on-hand − reserved)
          </label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 8, cursor: 'pointer' }}>
            <input type="checkbox" defaultChecked /> Optimise route by aisle sequence
          </label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, cursor: 'pointer' }}>
            <input type="checkbox" /> Print pick list on generation
          </label>
          <SecTitle right={undefined}>{''}</SecTitle>
          <div className="p-row"><span>Preview — lines to pick</span><b>1 line · 500 STRIP · Zone B</b></div>
          <div className="p-row"><span>Suggested HU</span><span className="mono">HU000012 (Lot L250415 · FEFO)</span></div>
        </TxnModal>
      )}
    </>
  )
}
