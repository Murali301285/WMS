import { useState } from 'react'
import { PageHead, DataTable, Field, CField, Flow, Modal, Badge, Icon } from '../components'
import { TxnModal, TxnFooter, SecTitle, LineItems, InsuranceBlock } from '../txn'
import { TxnHistoryModal } from '../masterTools'
import { dispatches } from '../mockData'

const LOCKED = ['In Transit', 'Delivered']

export default function Dispatch() {
  const [list, setList] = useState([...dispatches])
  const [show, setShow] = useState(false)
  const [lbl, setLbl] = useState(false)
  const [hist, setHist] = useState(false)
  const [lf, setLf] = useState({ size: '4 × 6 in (102 × 152 mm)', printer: 'Zebra ZT231 — Packing station', copies: '5', from: '1' })
  const lset = (k: string) => (v: string) => setLf(x => ({ ...x, [k]: v }))
  const [viewRow, setViewRow] = useState<Record<string, any> | null>(null)
  const [editRow, setEditRow] = useState<Record<string, any> | null>(null)
  const [ef, setEf] = useState({ transporter: '', vehicle: '' })
  const [nf, setNf] = useState({ so: 'SO0019 · ABC Electronics', transporter: 'SafeXpress', vehicle: '', driver: '' })
  const set = (k: string) => (v: string) => setNf(x => ({ ...x, [k]: v }))
  const add = (status: string) => {
    setList(l => [{ id: 'DO0012', so: nf.so.split(' ')[0], customer: 'C001', transporter: nf.transporter, vehicle: nf.vehicle || '—', invoice: 'INV-26-0102', ewb: 'EWB pending', status }, ...l])
    setShow(false)
  }
  const saveEdit = () => {
    if (!editRow) return
    setList(l => l.map(x => (x.id === editRow.id ? { ...x, transporter: ef.transporter, vehicle: ef.vehicle || '—' } : x)))
    setEditRow(null)
  }
  const onAction = (a: string, row: Record<string, any>) => {
    const st = String(row.status)
    if (a === 'view') setViewRow(row)
    if (a === 'Edit') {
      if (LOCKED.includes(st)) return alert(`${row.id} is ${st} — transporter/vehicle can no longer be changed.`)
      setEf({ transporter: String(row.transporter), vehicle: String(row.vehicle) }); setEditRow(row)
    }
    if (a === 'Hold / Release') {
      if (LOCKED.includes(st)) return alert(`${row.id} is ${st} — vehicle already left, cannot hold. Contact the transporter.`)
      setList(l => l.map(x => (x.id === row.id
        ? x.status === 'On Hold'
          ? { ...x, status: (x as any).prev ?? 'Draft' }
          : { ...x, prev: x.status, status: 'On Hold' }
        : x)))
    }
    if (a === 'delete') {
      if (st !== 'Draft' && st !== 'On Hold') return alert('Only Draft / On Hold dispatch orders can be deleted. Posted DOs have invoice & e-way bill — cancel those first.')
      if (window.confirm(`Delete ${row.id}? Packed cartons return to "Ready for Dispatch".`)) setList(l => l.filter(x => x.id !== row.id))
    }
  }
  return (
    <>
      <PageHead title="Dispatch" sub="Invoice, e-way bill, shipping label, transporter assignment → Dispatch Order" actions={<><button className="btn" onClick={() => setHist(true)}>⟲ View previous dispatches</button><button className="btn primary" onClick={() => setShow(true)}>+ New Dispatch Order</button></>} />
      <Flow steps={['Packed Order', 'Invoice', 'E-way Bill', 'Shipping Label', 'Assign Transporter', 'DO + Gate Out']} />
      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <h3>Create DO — SO0019 (Ready)</h3>
          <div className="form-grid">
            <Field label="Sales Order" value="SO0019 · ABC Electronics" />
            <Field label="Transporter" options={['SafeXpress', 'BlueDart Surface', 'Delhivery', 'Own Vehicle']} />
            <Field label="Vehicle Number" placeholder="KA01 …" />
            <Field label="Invoice #" value="INV-26-0101 (auto)" />
            <Field label="E-way Bill" value="Generate via GSTN API" />
          </div>
          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button className="btn primary">Create DO0012</button>
            <button className="btn" onClick={() => setLbl(true)}>Shipping Labels (5 cartons)</button>
          </div>
        </div>
        <div className="card">
          <h3>Gate-out Checklist</h3>
          <div className="p-row"><span>Cartons scanned at dock</span><span className="badge green">5 / 5</span></div>
          <div className="p-row"><span>Invoice attached</span><span className="badge green">Yes</span></div>
          <div className="p-row"><span>E-way bill validity</span><span className="badge green">3 days</span></div>
          <div className="p-row"><span>Security seal</span><span className="badge amber">Pending</span></div>
        </div>
      </div>
      <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>Dispatch Orders</h3>
      <DataTable
        exportName="dispatch-orders"
        cols={[
          { key: 'id', label: 'DO #', mono: true }, { key: 'so', label: 'SO', mono: true },
          { key: 'customer', label: 'Customer', mono: true }, { key: 'transporter', label: 'Transporter' },
          { key: 'vehicle', label: 'Vehicle', mono: true }, { key: 'invoice', label: 'Invoice', mono: true },
          { key: 'ewb', label: 'E-way Bill', mono: true }, { key: 'status', label: 'Status', badge: true },
        ]}
        rows={list}
        actions={{ custom: [{ icon: '✎', title: 'Edit' }, { icon: '⏸', title: 'Hold / Release' }], onAction }}
      />

      {hist && (
        <TxnHistoryModal
          title="Previous dispatch orders"
          onClose={() => setHist(false)}
          tabs={[{
            label: 'Dispatch orders',
            cols: [
              { key: 'date', label: 'Date', mono: true }, { key: 'id', label: 'DO #', mono: true },
              { key: 'so', label: 'SO', mono: true }, { key: 'customer', label: 'Customer', mono: true },
              { key: 'transporter', label: 'Transporter' }, { key: 'vehicle', label: 'Vehicle', mono: true },
              { key: 'invoice', label: 'Invoice', mono: true }, { key: 'ewb', label: 'E-way Bill', mono: true },
              { key: 'status', label: 'Status', badge: true },
            ],
            rows: [
              { date: '2026-06-09', ...list.find(x => x.id === 'DO0011') ?? {} },
              { date: '2026-06-08', ...list.find(x => x.id === 'DO0010') ?? {} },
              { date: '2026-06-03', id: 'DO0009', so: 'SO0016', customer: 'C002', transporter: 'Delhivery', vehicle: 'KA53 PQ 1122', invoice: 'INV-26-0092', ewb: 'EWB1029384650', status: 'Delivered' },
              { date: '2026-05-29', id: 'DO0008', so: 'SO0014', customer: 'C001', transporter: 'SafeXpress', vehicle: 'KA01 RS 7788', invoice: 'INV-26-0088', ewb: 'EWB1029384590', status: 'Delivered' },
              { date: '2026-05-22', id: 'DO0007', so: 'SO0013', customer: 'C003', transporter: 'Own Vehicle', vehicle: 'TN09 EF 9012', invoice: 'INV-26-0084', ewb: 'EWB1029384511', status: 'Delivered' },
            ],
          }]}
        />
      )}

      {lbl && (
        <Modal title="Print Shipping Labels — DO0012 (SO0019)" onClose={() => setLbl(false)}>
          <div className="grid cols-2" style={{ gap: 14, alignItems: 'start' }}>
            <div>
              <div className="form-grid">
                <CField label="Label size" value={lf.size} onChange={lset('size')}
                  options={['4 × 6 in (102 × 152 mm)', 'A5 (148 × 210 mm)', 'A6 (105 × 148 mm)']} />
                <CField label="Printer" value={lf.printer} onChange={lset('printer')}
                  options={['Zebra ZT231 — Packing station', 'Zebra ZD421 — Dock office', 'Laser A4 — Office']} />
                <CField label="Cartons (copies)" value={lf.copies} onChange={lset('copies')} type="number" />
                <CField label="Start from carton #" value={lf.from} onChange={lset('from')} type="number" />
              </div>
              <div className="kv" style={{ marginTop: 12 }}>
                <span className="k">Consignee</span><span>Amazon FC, Bidadi — Bengaluru 562109</span>
                <span className="k">Consignor</span><span>Chinergy WH01 — Bommasandra, Bengaluru 560099</span>
                <span className="k">Transporter</span><span>SafeXpress · LR pending</span>
                <span className="k">Invoice / EWB</span><span className="mono">INV-26-0101 · EWB on post</span>
                <span className="k">Weight</span><span>12.4 kg total · 5 cartons</span>
              </div>
            </div>
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 14, fontSize: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 8, marginBottom: 8 }}>
                <b style={{ fontSize: 13 }}>CHINERGY LOGISTICS</b>
                <span className="mono">DO0012</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div><span className="muted" style={{ fontSize: 10, textTransform: 'uppercase' }}>From</span><br />Chinergy WH01<br />Bommasandra, Bengaluru 560099</div>
                <div><span className="muted" style={{ fontSize: 10, textTransform: 'uppercase' }}>To</span><br /><b>Amazon FC, Bidadi</b><br />Bengaluru Rural 562109<br />Ph: 080-4567 8900</div>
              </div>
              <div style={{ fontFamily: 'monospace', background: 'repeating-linear-gradient(90deg,#000 0 2px,#fff 2px 5px)', height: 42, margin: '8px 0' }} />
              <div className="mono" style={{ textAlign: 'center', fontSize: 14 }}>SO0019 · INV-26-0101</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11.5 }}>
                <span>SafeXpress · Surface</span>
                <b>Carton {lf.from} of {lf.copies}</b>
                <span>2.5 kg</span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={() => { alert(`${lf.copies} shipping label(s) sent to ${lf.printer.split(' — ')[0]} (${lf.size}).`); setLbl(false) }}>Print labels</button>
            <button className="btn" onClick={() => setLbl(false)}>Cancel</button>
          </div>
        </Modal>
      )}

      {viewRow && (
        <Modal title={`Dispatch order · ${viewRow.id}`} onClose={() => setViewRow(null)}>
          <div className="so-tiles">
            <div className="so-tile"><small>SO</small><b className="mono">{viewRow.so}</b></div>
            <div className="so-tile"><small>Customer</small><b className="mono">{viewRow.customer}</b></div>
            <div className="so-tile"><small>Vehicle</small><b className="mono">{viewRow.vehicle}</b></div>
            <div className="so-tile"><small>Status</small><b><Badge>{String(viewRow.status)}</Badge></b></div>
          </div>
          <div className="so-sec">
            <h4><Icon name="truck" size={14} /> Shipment</h4>
            <div className="so-row"><span>Transporter</span><b>{viewRow.transporter}</b></div>
            <div className="so-row"><span>Invoice</span><b className="mono">{viewRow.invoice}</b></div>
            <div className="so-row"><span>E-way bill</span><b className="mono">{viewRow.ewb}</b></div>
            <div className="so-row"><span>Gate-out</span><span>{LOCKED.includes(String(viewRow.status)) ? 'Completed — cartons scanned, seal applied' : 'Pending checklist'}</span></div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            <span className="doc-chip"><Icon name="doc" size={13} /> {viewRow.invoice}</span>
            <span className="doc-chip"><Icon name="shield" size={13} /> {viewRow.ewb}</span>
            <span className="doc-chip"><Icon name="layers" size={13} /> Packing slip</span>
          </div>
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            {!LOCKED.includes(String(viewRow.status)) && (
              <button className="btn primary" onClick={() => { setEf({ transporter: String(viewRow.transporter), vehicle: String(viewRow.vehicle) }); setEditRow(viewRow); setViewRow(null) }}>✎ Edit</button>
            )}
            <button className="btn" onClick={() => setViewRow(null)}>Close</button>
          </div>
        </Modal>
      )}

      {editRow && (
        <Modal title={`Edit dispatch · ${editRow.id}`} onClose={() => setEditRow(null)}>
          <div className="form-grid">
            <CField label="Transporter" value={ef.transporter} onChange={v => setEf(x => ({ ...x, transporter: v }))}
              options={['SafeXpress', 'BlueDart Surface', 'Delhivery', 'Own Vehicle']} />
            <CField label="Vehicle no." value={ef.vehicle} onChange={v => setEf(x => ({ ...x, vehicle: v }))} placeholder="KA01 …" />
          </div>
          <div className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>Invoice & e-way bill are tied to the consignment — changing the vehicle updates Part-B of the EWB automatically.</div>
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={saveEdit}>Save</button>
            <button className="btn" onClick={() => setEditRow(null)}>Cancel</button>
          </div>
        </Modal>
      )}

      {show && (
        <TxnModal ico="truck" title="New Dispatch Order" onClose={() => setShow(false)}
          footer={<TxnFooter onClose={() => setShow(false)} onDraft={() => add('Draft')} onPost={() => add('In Transit')} postLabel="Create DO" />}>
          <SecTitle>Dispatch details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="field"><label>Reference no.</label><input value="DO0012" disabled /></div>
            <CField label="Sales order *" value={nf.so} onChange={set('so')}
              options={['SO0019 · ABC Electronics', 'SO0020 · XYZ Medical', 'SO0021 · ABC Electronics']} />
            <CField label="Transporter *" value={nf.transporter} onChange={set('transporter')}
              options={['SafeXpress', 'BlueDart Surface', 'Delhivery', 'Own Vehicle']} />
            <CField label="Vehicle no." value={nf.vehicle} onChange={set('vehicle')} placeholder="KA01 …" />
            <CField label="Driver name" value={nf.driver} onChange={set('driver')} />
            <div className="field"><label>E-way bill</label><input value="Generate via GSTN API on post" disabled /></div>
          </div>
          <SecTitle>Cartons / items</SecTitle>
          <LineItems simple />
          <InsuranceBlock />
        </TxnModal>
      )}
    </>
  )
}
