import { useState } from 'react'
import { PageHead, DataTable, CField, MockNote } from '../components'
import { TxnHistoryModal } from '../masterTools'
import { TxnModal, TxnFooter, SecTitle, LineItems, TermsBlock, InsuranceBlock } from '../txn'

const seed = [
  { ref: 'CL/DC/26-27/0120', type: 'Non-returnable', party: 'ABC Electronics', from: 'WH01 — Bengaluru', date: '2026-06-08', vehicle: 'KA01 AB 1234', total: '₹84,560', status: 'Posted' },
  { ref: 'CL/DC/26-27/0119', type: 'Returnable', party: 'Kitting Unit — Hosur (job work)', from: 'WH01 — Bengaluru', date: '2026-06-06', vehicle: 'KA05 GH 3456', total: '₹12,300', status: 'In Transit' },
  { ref: 'CS/DC/26-27/0041', type: 'Non-returnable', party: 'XYZ Medical', from: 'WH01 — Bengaluru', date: '2026-06-04', vehicle: 'MH12 CD 5678', total: '₹51,691', status: 'Delivered' },
  { ref: 'CL/DC/26-27/0118', type: 'Job work', party: 'Sunrise Foods', from: 'Kitting Unit — Hosur', date: '2026-06-02', vehicle: 'TN09 EF 9012', total: '₹9,840', status: 'Draft' },
]

export default function Challans() {
  const [list, setList] = useState(seed)
  const [hist, setHist] = useState(false)
  const [show, setShow] = useState(false)
  const [f, setF] = useState({ type: 'Non-returnable', party: 'ABC Electronics', from: 'WH01 — Bengaluru', date: '', vehicle: '' })
  const set = (k: string) => (v: string) => setF(s => ({ ...s, [k]: v }))
  const nextRef = 'CL/DC/26-27/0121'

  const add = (status: string) => {
    if (!f.date) return alert('Dispatch date is required')
    setList(l => [{ ref: nextRef, type: f.type, party: f.party, from: f.from, date: f.date, vehicle: f.vehicle || '—', total: '₹—', status }, ...l])
    setShow(false)
  }

  return (
    <>
      <PageHead
        title="Delivery Challan"
        sub="Outward delivery challans — returnable, non-returnable and job-work"
        actions={<><button className="btn" onClick={() => setHist(true)}>⟲ View previous challans</button><button className="btn primary" onClick={() => setShow(true)}>+ New DC</button></>}
      />
      <MockNote>posting a DC reserves/issues stock and (for non-returnable) feeds the e-way bill & invoice flow.</MockNote>
      <DataTable
        exportName="delivery-challans"
        cols={[
          { key: 'ref', label: 'DC no.', mono: true }, { key: 'type', label: 'Type' },
          { key: 'party', label: 'Party' }, { key: 'from', label: 'From location' },
          { key: 'date', label: 'Dispatch date' }, { key: 'vehicle', label: 'Vehicle', mono: true },
          { key: 'total', label: 'Total', num: true }, { key: 'status', label: 'Status', badge: true },
        ]}
        rows={list}
        actions={{ custom: [{ icon: '🖨', title: 'Print DC' }] }}
      />

      {hist && (
        <TxnHistoryModal
          title="Previous delivery challans"
          onClose={() => setHist(false)}
          tabs={[{
            label: 'Delivery challans',
            cols: [
              { key: 'date', label: 'Date', mono: true }, { key: 'ref', label: 'DC ref', mono: true },
              { key: 'type', label: 'Type' }, { key: 'party', label: 'Party' },
              { key: 'from', label: 'From' }, { key: 'vehicle', label: 'Vehicle', mono: true },
              { key: 'total', label: 'Total value', num: true }, { key: 'status', label: 'Status', badge: true },
            ],
            rows: [
              ...list,
              { ref: 'CL/DC/26-27/0117', type: 'Returnable', party: 'Kitting Unit — Hosur (job work)', from: 'WH01 — Bengaluru', date: '2026-05-27', vehicle: 'KA05 GH 3456', total: '₹18,400', status: 'Closed' },
              { ref: 'CL/DC/26-27/0116', type: 'Non-returnable', party: 'ABC Electronics', from: 'WH01 — Bengaluru', date: '2026-05-20', vehicle: 'KA01 AB 1234', total: '₹64,120', status: 'Delivered' },
            ],
          }]}
        />
      )}

      {show && (
        <TxnModal ico="doc" title="New Delivery Challan" onClose={() => setShow(false)}
          footer={<TxnFooter onClose={() => setShow(false)} onDraft={() => add('Draft')} onPost={() => add('Posted')} />}>
          <SecTitle>Challan details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="field"><label>Reference no.</label><input value={nextRef} disabled /></div>
            <CField label="DC type *" value={f.type} onChange={set('type')} options={['Non-returnable', 'Returnable', 'Job work']} />
            <CField label="Party *" value={f.party} onChange={set('party')}
              options={['ABC Electronics', 'XYZ Medical', 'Sunrise Foods', 'Rahul Traders', 'Kitting Unit — Hosur (job work)']} />
            <CField label="From location *" value={f.from} onChange={set('from')}
              options={['WH01 — Bengaluru', 'WH02 — Chennai', 'Kitting Unit — Hosur']} />
            <CField label="Dispatch date *" value={f.date} onChange={set('date')} type="date" />
            <CField label="Vehicle no." value={f.vehicle} onChange={set('vehicle')} placeholder="KA01 …" />
          </div>
          <SecTitle>Line items</SecTitle>
          <LineItems />
          <TermsBlock />
          <InsuranceBlock />
        </TxnModal>
      )}
    </>
  )
}
