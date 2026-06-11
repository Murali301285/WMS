import { useState } from 'react'
import { PageHead, DataTable, Tabs, Field, CField, Flow, MockNote, PhotoGallery, NamedDocs, Badge } from '../components'
import { TxnModal, TxnFooter, SecTitle, LineItems } from '../txn'
import { ExcelTools } from '../masterTools'
import { asns, grns } from '../mockData'

const ARRIVAL_MODES = ['Truck — Full load (FTL)', 'Truck — Part load (LTL)', 'Courier / parcel (3rd-party)', 'Customer own vehicle']
const COURIERS = ['BlueDart', 'Delhivery', 'DTDC', 'India Post', 'Ecom Express', 'Other']
const isCourier = (m: string) => m.startsWith('Courier')

const seedGate = [
  { id: 'GE-0012', asn: 'ASN0006', mode: 'Truck — FTL', ref: 'MH12 CD 5678', who: 'Ramesh (driver) · 98220 11223', dock: 'Dock 1', inTime: '11 Jun, 10:42 AM', pkgs: 26, status: 'Open' },
  { id: 'GE-0011', asn: '— (unplanned)', mode: 'Courier / parcel', ref: 'AWB 6909 8812 3344', who: 'BlueDart', dock: 'Courier desk', inTime: '11 Jun, 09:15 AM', pkgs: 3, status: 'Open' },
  { id: 'GE-0010', asn: 'ASN0005', mode: 'Truck — LTL', ref: 'TN09 EF 9012', who: 'Suresh (driver) · 97400 55667', dock: 'Dock 2', inTime: '09 Jun, 02:50 PM', pkgs: 8, status: 'Done' },
]

/* expected lines pulled from the selected ASN — receiving clerk only fills actuals */
const RECV_SEED = [
  { sku: 'XYZ010 · Surgical Gloves Box', lot: 'L250310', expected: 400, received: '400', damaged: '0', reason: '—' },
  { sku: 'XYZ011 · Paracetamol 500mg Strip', lot: 'L250311', expected: 400, received: '392', damaged: '8', reason: 'Crushed cartons' },
]

const seedHus = [
  { hu: 'HU000016', grn: 'GRN0041', sku: 'SUN005', type: 'Carton', qty: 100, status: 'Stored' },
  { hu: 'HU000015', grn: 'GRN0041', sku: 'SUN005', type: 'Carton', qty: 100, status: 'Stored' },
]

export default function Inbound() {
  const [tab, setTab] = useState('ASN')
  const [list, setList] = useState([...asns])
  const [show, setShow] = useState(false)
  const blank = { customer: 'C001 · ABC Electronics', expected: '', mode: ARRIVAL_MODES[0], vehicle: '', transporter: 'SafeXpress', dock: 'Dock 1' }
  const [nf, setNf] = useState(blank)
  const set = (k: string) => (v: string) => setNf(x => ({ ...x, [k]: v }))
  const courier = isCourier(nf.mode)
  const add = (status: string) => {
    if (!nf.expected) return alert('Expected date is required')
    setList(l => [{ id: 'ASN0008', customer: nf.customer, expected: nf.expected, lines: 1, units: 0, vehicle: nf.vehicle || '—', status }, ...l])
    setShow(false); setNf(blank)
  }
  const importRows = (rows: Record<string, any>[]) => {
    let ok = 0, skip = 0
    rows.forEach((r, i) => {
      if (!r['Customer'] || !r['Expected date']) { skip++; return }
      setList(l => [{
        id: `ASN00${9 + i}`, customer: String(r['Customer']), expected: String(r['Expected date']),
        lines: +r['Lines'] || 1, units: +r['Units'] || 0, vehicle: String(r['Vehicle / AWB no.'] ?? '—'), status: 'Draft',
      }, ...l])
      ok++
    })
    alert(`Import complete — ${ok} ASN(s) created as Draft, ${skip} skipped (missing customer/date).`)
  }
  const fromPdf = (file: string) => {
    setNf({ ...blank, expected: '2026-06-15', vehicle: 'AWB 9912 3456 7890', mode: ARRIVAL_MODES[2], transporter: 'BlueDart' })
    alert(`AI extracted ASN details from ${file} — review and submit.`)
    setShow(true)
  }

  /* gate entry */
  const [gate, setGate] = useState(seedGate)
  const [geShow, setGeShow] = useState(false)
  const geBlank = { asn: 'ASN0007 — ABC Electronics', mode: ARRIVAL_MODES[0], vehicle: '', driver: '', phone: '', courier: 'BlueDart', awb: '', pkgs: '', seal: '', dock: 'Dock 1', condition: 'OK — no visible damage', remarks: '' }
  const [ge, setGe] = useState(geBlank)
  const gset = (k: string) => (v: string) => setGe(x => ({ ...x, [k]: v }))
  const geCourier = isCourier(ge.mode)
  const saveGate = () => {
    if (geCourier && !ge.awb) return alert('AWB / docket number is required for courier receipts')
    if (!geCourier && !ge.vehicle) return alert('Vehicle number is required')
    setGate(g => [{
      id: `GE-00${13 + g.length - seedGate.length}`, asn: ge.asn.split(' — ')[0],
      mode: geCourier ? 'Courier / parcel' : ge.mode.replace('Truck — Full load (FTL)', 'Truck — FTL').replace('Truck — Part load (LTL)', 'Truck — LTL'),
      ref: geCourier ? `AWB ${ge.awb}` : ge.vehicle,
      who: geCourier ? ge.courier : `${ge.driver || '—'} (driver) · ${ge.phone || '—'}`,
      dock: geCourier ? 'Courier desk' : ge.dock, inTime: 'Just now', pkgs: +ge.pkgs || 0, status: 'Open',
    }, ...g])
    setGeShow(false); setGe(geBlank)
  }

  /* ── GRN (receiving) ── */
  const [grnList, setGrnList] = useState([...grns])
  const [grnShow, setGrnShow] = useState(false)
  const [grnSrc, setGrnSrc] = useState('GE-0012 · ASN0006 — XYZ Medical (truck, Dock 1)')
  const [grnQc, setGrnQc] = useState('Pass to stock')
  const [rl, setRl] = useState(RECV_SEED)
  const setLine = (i: number, k: string, v: string) => setRl(ls => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)))
  const tExp = rl.reduce((s, l) => s + l.expected, 0)
  const tRec = rl.reduce((s, l) => s + (+l.received || 0), 0)
  const tDmg = rl.reduce((s, l) => s + (+l.damaged || 0), 0)
  const tVar = tRec + tDmg - tExp
  const postGrn = () => {
    const disc = tVar !== 0 || tDmg > 0 ? `${tVar < 0 ? tVar : '+' + tVar}${tDmg ? ` (${tDmg} damaged)` : ''}` : '—'
    setGrnList(l => [{
      id: 'GRN0043', asn: grnSrc.split(' · ')[1]?.split(' — ')[0] ?? '—', customer: 'C002',
      received: '2026-06-11 ' + new Date().toTimeString().slice(0, 5), lines: rl.length,
      expectedQty: tExp, receivedQty: tRec, discrepancy: disc,
      status: grnQc === 'Pass to stock' ? 'Pending HU' : 'QC-Hold',
    }, ...l])
    setGate(g => g.map(x => (x.id === grnSrc.split(' · ')[0] ? { ...x, status: 'Done' } : x)))
    if (tVar !== 0 || tDmg > 0) alert(`GRN posted with discrepancy (${disc}). Email alert sent to the customer and warehouse manager.`)
    setGrnShow(false); setRl(RECV_SEED)
  }

  /* ── HU generation ── */
  const [hus, setHus] = useState(seedHus)
  const pendingGrns = grnList.filter(g => g.status === 'Pending HU')
  const [huGrn, setHuGrn] = useState('')
  const selGrn = grnList.find(g => g.id === huGrn) ?? pendingGrns[0]
  const [huPer, setHuPer] = useState('80')
  const [huType, setHuType] = useState('Carton')
  const huCount = selGrn ? Math.ceil(selGrn.receivedQty / Math.max(1, +huPer || 1)) : 0
  const generateHus = () => {
    if (!selGrn) return alert('No GRN pending HU generation')
    const per = Math.max(1, +huPer || 1)
    const start = 17 + hus.length - seedHus.length + 1
    const fresh = Array.from({ length: huCount }, (_, i) => ({
      hu: 'HU' + String(start + i).padStart(6, '0'), grn: selGrn.id, sku: 'XYZ010',
      type: huType, qty: Math.min(per, selGrn.receivedQty - i * per), status: 'Pending Putaway',
    }))
    setHus(h => [...fresh, ...h])
    setGrnList(l => l.map(g => (g.id === selGrn.id ? { ...g, status: 'HU Generated' } : g)))
    alert(`${huCount} HU barcode labels generated for ${selGrn.id} — ready to print & putaway.`)
  }

  return (
    <>
      <PageHead
        title="Inbound Management"
        sub="ASN upload → gate entry → receiving (GRN) → HU barcode generation"
      />
      <Flow steps={['ASN', 'Gate Entry', 'GRN / Receiving', 'HU Generation', 'Putaway']} />
      <Tabs tabs={['ASN', 'Gate Entry', 'GRN', 'HU Generation']} active={tab} onChange={setTab} />

      {tab === 'ASN' && (<>
        <div className="toolbar">
          <button className="btn primary" onClick={() => setShow(true)}>+ New ASN</button>
          <span style={{ flex: 1 }} />
          <ExcelTools
            entity="ASNs"
            headers={['Customer', 'Expected date', 'Mode of arrival', 'Vehicle / AWB no.', 'Transporter / Courier', 'Dock', 'Lines', 'Units']}
            sample={[['C002 · XYZ Medical', '2026-06-15', 'Truck — Full load (FTL)', 'KA01 AB 1234', 'SafeXpress', 'Dock 1', 2, 800]]}
            onRows={importRows}
            onPdf={fromPdf}
          />
        </div>
        <DataTable
          exportName="asns"
          cols={[
            { key: 'id', label: 'ASN #', mono: true }, { key: 'customer', label: 'Customer' },
            { key: 'expected', label: 'Expected' }, { key: 'lines', label: 'Lines', num: true },
            { key: 'units', label: 'Units', num: true }, { key: 'vehicle', label: 'Vehicle / AWB', mono: true },
            { key: 'status', label: 'Status', badge: true },
          ]}
          rows={list}
          actions={{}}
        />
      </>)}

      {tab === 'Gate Entry' && (<>
        <div className="toolbar">
          <button className="btn primary" onClick={() => setGeShow(true)}>+ New gate entry</button>
        </div>
        <DataTable
          exportName="gate-entries"
          cols={[
            { key: 'id', label: 'Entry #', mono: true }, { key: 'asn', label: 'ASN ref', mono: true },
            { key: 'mode', label: 'Arrival mode' }, { key: 'ref', label: 'Vehicle / AWB', mono: true },
            { key: 'who', label: 'Driver / Courier' }, { key: 'dock', label: 'Dock' },
            { key: 'inTime', label: 'In-time' }, { key: 'pkgs', label: 'Packages', num: true },
            { key: 'status', label: 'Status', badge: true },
          ]}
          rows={gate}
          actions={{}}
        />
        <div className="grid cols-2" style={{ marginTop: 14 }}>
          <div className="card">
            <h3>Vehicles at gate</h3>
            <div className="p-row"><span className="mono">MH12 CD 5678</span><span>ASN0006 · Dock 1 · waiting 22 min</span></div>
            <div className="p-row"><span className="mono">KA01 AB 1234</span><span>ASN0007 · ETA 14:30</span></div>
          </div>
          <div className="card">
            <h3>Courier desk — today</h3>
            <div className="p-row"><span className="mono">AWB 6909 8812 3344</span><span>BlueDart · 3 parcels · <Badge>Open</Badge></span></div>
            <div className="p-row"><span className="mono">AWB 1122 4455 6677</span><span>Delhivery · 1 parcel · <Badge>Done</Badge></span></div>
          </div>
        </div>
      </>)}

      {tab === 'GRN' && (<>
        <div className="toolbar">
          <button className="btn primary" onClick={() => setGrnShow(true)}>+ New GRN (receive against gate entry)</button>
        </div>
        <DataTable
          exportName="grns"
          cols={[
            { key: 'id', label: 'GRN #', mono: true }, { key: 'asn', label: 'ASN', mono: true },
            { key: 'customer', label: 'Customer', mono: true }, { key: 'received', label: 'Received At' },
            { key: 'expectedQty', label: 'Expected', num: true }, { key: 'receivedQty', label: 'Received', num: true },
            { key: 'discrepancy', label: 'Discrepancy' }, { key: 'status', label: 'Status', badge: true },
          ]}
          rows={grnList}
          actions={{}}
        />
      </>)}

      {tab === 'HU Generation' && (
        <>
          <div className="grid cols-2">
            <div className="card">
              <h3>Generate Handling Units</h3>
              {pendingGrns.length === 0 && <div className="muted" style={{ marginBottom: 10 }}>No GRN pending HU generation — post a GRN first.</div>}
              <div className="form-grid">
                <CField label="GRN (status: Pending HU)" value={selGrn?.id ?? ''} onChange={setHuGrn}
                  options={pendingGrns.map(g => g.id)} />
                <div className="field"><label>Received qty (from GRN)</label><input value={selGrn?.receivedQty ?? '—'} disabled /></div>
                <CField label="Units per HU" value={huPer} onChange={setHuPer} type="number" />
                <CField label="HU type" value={huType} onChange={setHuType} options={['Pallet', 'Carton', 'Tote']} />
                <div className="field"><label>HUs to generate (auto)</label><input value={huCount || '—'} disabled /></div>
              </div>
              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                <button className="btn primary" onClick={generateHus} disabled={!selGrn}>Generate {huCount || ''} HUs</button>
                <button className="btn" onClick={() => alert('Sent to label printer (Code 128, 4×6 in).')}>Print HU labels</button>
              </div>
            </div>
            <div className="card">
              <h3>Label Preview</h3>
              <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 16, textAlign: 'center', maxWidth: 260 }}>
                <div style={{ fontWeight: 700 }}>CHINERGY WH01</div>
                <div style={{ fontFamily: 'monospace', fontSize: 28, letterSpacing: 2, margin: '10px 0', background: 'repeating-linear-gradient(90deg,#000 0 2px,#fff 2px 5px)', height: 48 }} />
                <div className="mono" style={{ fontSize: 16 }}>HU000018</div>
                <div className="muted" style={{ fontSize: 11.5, marginTop: 6 }}>C002 · XYZ010 · Lot L250310 · {huPer} {huType.toUpperCase()}<br />{selGrn?.id ?? 'GRN0042'} · 2026-06-11</div>
              </div>
            </div>
          </div>
          <h3 style={{ fontSize: 14.5, margin: '18px 0 10px' }}>Generated handling units</h3>
          <DataTable
            exportName="handling-units"
            cols={[
              { key: 'hu', label: 'HU barcode', mono: true }, { key: 'grn', label: 'GRN', mono: true },
              { key: 'sku', label: 'SKU', mono: true }, { key: 'type', label: 'HU type' },
              { key: 'qty', label: 'Qty', num: true }, { key: 'status', label: 'Status', badge: true },
            ]}
            rows={hus}
            actions={{}}
          />
        </>
      )}

      {show && (
        <TxnModal ico="truck" title="New ASN (Advance Shipping Notice)" onClose={() => setShow(false)}
          footer={<TxnFooter onClose={() => setShow(false)} onDraft={() => add('Draft')} onPost={() => add('In Transit')} postLabel="Submit ASN" />}>
          <SecTitle>ASN details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="field"><label>Reference no.</label><input value="ASN0008" disabled /></div>
            <CField label="Customer *" value={nf.customer} onChange={set('customer')}
              options={['C001 · ABC Electronics', 'C002 · XYZ Medical', 'C003 · Sunrise Foods', 'C004 · Rahul Traders']} />
            <CField label="Expected date *" value={nf.expected} onChange={set('expected')} type="date" />
            <CField label="Mode of arrival" value={nf.mode} onChange={set('mode')} options={ARRIVAL_MODES} />
            <CField label={courier ? 'AWB / docket no.' : 'Vehicle no.'} value={nf.vehicle} onChange={set('vehicle')}
              placeholder={courier ? '6909 8812 3344' : 'KA01 …'} />
            <CField label={courier ? 'Courier partner' : 'Transporter'} value={nf.transporter} onChange={set('transporter')}
              options={courier ? COURIERS : ['SafeXpress', 'BlueDart Surface', 'Delhivery', 'Customer own vehicle']} />
            {!courier && <CField label="Dock" value={nf.dock} onChange={set('dock')} options={['Dock 1', 'Dock 2']} />}
          </div>
          <SecTitle>Expected line items</SecTitle>
          <LineItems simple />
          <div style={{ marginTop: 12 }}>
            <PhotoGallery label="Shipment photos" max={5} />
          </div>
          <NamedDocs max={10} />
          <div className="field" style={{ marginTop: 12 }}>
            <label>Notes</label>
            <textarea rows={2} placeholder="Packing details, special handling…" />
          </div>
        </TxnModal>
      )}

      {geShow && (
        <TxnModal ico="shield" title="New Gate Entry" onClose={() => setGeShow(false)}
          footer={<TxnFooter onClose={() => setGeShow(false)} onPost={saveGate} postLabel="Create gate entry → GRN pending" />}>
          <SecTitle>Arrival</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <CField label="ASN reference" value={ge.asn} onChange={gset('asn')}
              options={['ASN0006 — XYZ Medical', 'ASN0007 — ABC Electronics', '— Unplanned arrival']} />
            <CField label="Mode of arrival" value={ge.mode} onChange={gset('mode')} options={ARRIVAL_MODES} />
            {geCourier ? (<>
              <CField label="Courier partner *" value={ge.courier} onChange={gset('courier')} options={COURIERS} />
              <CField label="AWB / docket no. *" value={ge.awb} onChange={gset('awb')} placeholder="6909 8812 3344" />
              <CField label="No. of parcels *" value={ge.pkgs} onChange={gset('pkgs')} type="number" />
            </>) : (<>
              <CField label="Vehicle number *" value={ge.vehicle} onChange={gset('vehicle')} placeholder="MH12 CD 5678" />
              <CField label="Driver name" value={ge.driver} onChange={gset('driver')} />
              <CField label="Driver phone" value={ge.phone} onChange={gset('phone')} />
              <CField label="Seal number" value={ge.seal} onChange={gset('seal')} />
              <CField label="Dock door" value={ge.dock} onChange={gset('dock')} options={['Dock 1', 'Dock 2']} />
              <CField label="No. of packages" value={ge.pkgs} onChange={gset('pkgs')} type="number" />
            </>)}
            <CField label="Condition on arrival" value={ge.condition} onChange={gset('condition')}
              options={['OK — no visible damage', 'Partial damage — photos attached', 'Seal broken / tamper suspected', 'Wet / water damage']} />
          </div>
          {geCourier && (
            <div className="muted" style={{ fontSize: 12.5, margin: '0 0 12px', padding: '8px 12px', background: 'var(--primary-soft)', borderRadius: 8 }}>
              Courier receipt: parcels are received at the courier desk without a dock slot. Verify parcel count
              against the AWB, photograph any damaged parcel before signing the courier POD, and link to an ASN
              (or mark unplanned — the customer is notified to confirm contents before GRN).
            </div>
          )}
          <SecTitle>Evidence</SecTitle>
          <PhotoGallery label={geCourier ? 'Parcel / damage photos' : 'Vehicle & seal photos'} max={5} />
          <NamedDocs max={10} />
          <div className="field" style={{ marginTop: 12 }}>
            <label>Remarks</label>
            <textarea rows={2} value={ge.remarks} onChange={e => setGe(x => ({ ...x, remarks: e.target.value }))} placeholder="Late arrival, partial unload…" />
          </div>
        </TxnModal>
      )}

      {grnShow && (
        <TxnModal ico="box" title="New GRN — Receiving" xl onClose={() => setGrnShow(false)}
          footer={<TxnFooter onClose={() => setGrnShow(false)} onPost={postGrn} postLabel={`Post GRN (${tRec} good / ${tDmg} damaged)`} />}>
          <SecTitle>Receive against</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="field"><label>GRN no. (auto)</label><input value="GRN0043" disabled /></div>
            <CField label="Open gate entry *" value={grnSrc} onChange={setGrnSrc}
              options={['GE-0012 · ASN0006 — XYZ Medical (truck, Dock 1)', 'GE-0011 · Unplanned — BlueDart courier (3 parcels)']} />
            <div className="field"><label>Received by</label><input value="Operator 1 · WH01" disabled /></div>
            <CField label="After receiving" value={grnQc} onChange={setGrnQc}
              options={['Pass to stock', 'Send to QC hold (inspection required)']} />
          </div>

          <SecTitle>Scan & count — expected vs received</SecTitle>
          <div className="table-wrap" style={{ marginBottom: 4 }}>
            <table>
              <thead><tr><th>SKU (scan barcode)</th><th>Lot</th><th className="num">Expected</th><th className="num">Received OK</th><th className="num">Damaged</th><th>Reason</th><th className="num">Variance</th></tr></thead>
              <tbody>
                {rl.map((l, i) => {
                  const v = (+l.received || 0) + (+l.damaged || 0) - l.expected
                  return (
                    <tr key={i}>
                      <td>{l.sku}</td><td className="mono">{l.lot}</td>
                      <td className="num">{l.expected}</td>
                      <td className="num"><input style={{ width: 80, textAlign: 'right' }} type="number" value={l.received} onChange={e => setLine(i, 'received', e.target.value)} /></td>
                      <td className="num"><input style={{ width: 70, textAlign: 'right' }} type="number" value={l.damaged} onChange={e => setLine(i, 'damaged', e.target.value)} /></td>
                      <td><input style={{ width: 140 }} value={l.reason} onChange={e => setLine(i, 'reason', e.target.value)} /></td>
                      <td className={`num mono ${v !== 0 ? 'mono' : ''}`} style={{ color: v < 0 ? 'var(--red)' : v > 0 ? 'var(--amber)' : 'var(--green)' }}>{v > 0 ? '+' + v : v}</td>
                    </tr>
                  )
                })}
                <tr style={{ fontWeight: 700 }}>
                  <td>Total</td><td /><td className="num">{tExp}</td><td className="num">{tRec}</td><td className="num">{tDmg}</td><td />
                  <td className="num" style={{ color: tVar < 0 ? 'var(--red)' : tVar > 0 ? 'var(--amber)' : 'var(--green)' }}>{tVar > 0 ? '+' + tVar : tVar}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="muted" style={{ fontSize: 12.5, marginBottom: 12 }}>
            Any variance or damage automatically flags the GRN and emails the customer + warehouse manager. Damaged units go to the QC / quarantine bin, not to stock.
          </div>
          <SecTitle>Evidence</SecTitle>
          <PhotoGallery label="Receiving photos (damage, seals, pallets)" max={5} />
          <NamedDocs max={10} />
          <div className="field" style={{ marginTop: 12 }}>
            <label>Remarks</label>
            <textarea rows={2} placeholder="Shortage noted on line 2…" />
          </div>
        </TxnModal>
      )}
    </>
  )
}
