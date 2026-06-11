import { useState } from 'react'
import { PageHead, DataTable, Toolbar, CField, Flow, SearchSelect, Badge, Icon } from '../components'
import { TxnModal, TxnFooter, SecTitle, LineItems, TermsBlock } from '../txn'
import { ExcelTools, TxnHistoryModal } from '../masterTools'
import { salesOrders } from '../mockData'

const EDITABLE = ['Draft', 'Allocated']

export default function Orders() {
  const [list, setList] = useState([...salesOrders])
  const [show, setShow] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [viewRow, setViewRow] = useState<Record<string, any> | null>(null)
  const [hist, setHist] = useState(false)
  const blank = { customer: 'C001 · ABC Electronics', shipTo: '', due: '', priority: 'Normal' }
  const [nf, setNf] = useState(blank)
  const set = (k: string) => (v: string) => setNf(x => ({ ...x, [k]: v }))
  const add = (status: string) => {
    if (!nf.due) return alert('Due date is required')
    if (editId) {
      setList(l => l.map(o => (o.id === editId ? { ...o, customer: nf.customer, shipTo: nf.shipTo || '—', due: nf.due } : o)))
    } else {
      setList(l => [{ id: 'SO0022', customer: nf.customer, lines: 1, units: 0, shipTo: nf.shipTo || '—', due: nf.due, status }, ...l])
    }
    setShow(false); setEditId(null); setNf(blank)
  }
  const importRows = (rows: Record<string, any>[]) => {
    let ok = 0, skip = 0
    rows.forEach((r, i) => {
      if (!r['Customer'] || !r['Due date']) { skip++; return }
      setList(l => [{
        id: `SO00${23 + i}`, customer: String(r['Customer']), lines: +r['Lines'] || 1, units: +r['Units'] || 0,
        shipTo: String(r['Ship to'] ?? '—'), due: String(r['Due date']), status: 'Draft',
      }, ...l])
      ok++
    })
    alert(`Import complete — ${ok} order(s) created as Draft (allocation runs on posting), ${skip} skipped.`)
  }
  const fromPdf = (file: string) => {
    setNf({ customer: 'C002 · XYZ Medical', shipTo: 'Apollo Pharmacy DC, Pune', due: '2026-06-18', priority: 'High' })
    alert(`AI extracted order details from ${file} — review lines and post.`)
    setEditId(null); setShow(true)
  }

  return (
    <>
      <PageHead title="Sales Orders" sub="Customer uploads SO → allocation reserves stock (FIFO/FEFO) → pick list generated" />
      <Flow steps={['SO Created', 'Allocated (stock reserved)', 'Picking', 'Packed', 'Dispatched', 'Delivered']} />
      <div className="toolbar">
        <button className="btn primary" onClick={() => { setEditId(null); setNf(blank); setShow(true) }}>+ New Order</button>
        <button className="btn" onClick={() => setHist(true)}>⟲ View previous orders</button>
        <SearchSelect className="sm" options={['All Statuses', 'Draft', 'Allocated', 'Picking', 'Packed', 'Dispatched', 'Delivered']} />
        <span style={{ flex: 1 }} />
        <ExcelTools
          entity="Sales orders"
          headers={['Customer', 'Ship to', 'Due date', 'Priority', 'Lines', 'Units', 'SKU 1', 'Qty 1', 'SKU 2', 'Qty 2']}
          sample={[['C001 · ABC Electronics', 'Flipkart FC, Hoskote', '2026-06-20', 'Normal', 2, 450, 'ABC001', 300, 'ABC002', 150]]}
          onRows={importRows}
          onPdf={fromPdf}
        />
      </div>
      <DataTable
        exportName="sales-orders"
        cols={[
          { key: 'id', label: 'SO #', mono: true }, { key: 'customer', label: 'Customer' },
          { key: 'lines', label: 'Lines', num: true }, { key: 'units', label: 'Units', num: true },
          { key: 'shipTo', label: 'Ship To' }, { key: 'due', label: 'Due' },
          { key: 'status', label: 'Status', badge: true },
        ]}
        rows={list}
        actions={{
          del: false,
          custom: [{ icon: '✎', title: 'Edit' }],
          onAction: (a, row) => {
            if (a === 'view') setViewRow(row)
            if (a === 'Edit') {
              if (!EDITABLE.includes(String(row.status))) return alert(`Order is already "${row.status}" — only Draft / Allocated orders can be edited. Use Returns for shipped goods.`)
              setNf({ customer: String(row.customer), shipTo: String(row.shipTo), due: String(row.due), priority: 'Normal' })
              setEditId(String(row.id)); setShow(true)
            }
          },
        }}
      />

      {hist && (
        <TxnHistoryModal
          title="Previous sales orders"
          onClose={() => setHist(false)}
          tabs={[{
            label: 'Sales orders',
            cols: [
              { key: 'date', label: 'Date', mono: true }, { key: 'id', label: 'SO #', mono: true },
              { key: 'customer', label: 'Customer' }, { key: 'lines', label: 'Lines', num: true },
              { key: 'units', label: 'Units', num: true }, { key: 'shipTo', label: 'Ship To' },
              { key: 'due', label: 'Due', mono: true }, { key: 'status', label: 'Status', badge: true },
            ],
            rows: [
              ...list.map(o => ({ ...o, date: o.due })),
              { date: '2026-06-03', id: 'SO0016', customer: 'C002 · XYZ Medical', lines: 1, units: 350, shipTo: 'MedPlus DC, Hyderabad', due: '2026-06-04', status: 'Delivered' },
              { date: '2026-05-28', id: 'SO0014', customer: 'C001 · ABC Electronics', lines: 2, units: 600, shipTo: 'Amazon FC, Bidadi', due: '2026-05-29', status: 'Delivered' },
              { date: '2026-05-21', id: 'SO0013', customer: 'C003 · Sunrise Foods', lines: 1, units: 80, shipTo: 'More Megastore, Chennai', due: '2026-05-23', status: 'Delivered' },
            ],
          }]}
        />
      )}

      {viewRow && (() => {
        const FLOW = ['Created', 'Allocated', 'Picking', 'Packed', 'Dispatched', 'Delivered']
        const cur = Math.max(0, FLOW.indexOf(String(viewRow.status) === 'Draft' ? 'Created' : String(viewRow.status)))
        const editable = EDITABLE.includes(String(viewRow.status))
        return (
          <TxnModal ico="doc" title={`Sales Order · ${viewRow.id}`} onClose={() => setViewRow(null)}
            footer={
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                {editable && (
                  <button className="btn primary" onClick={() => {
                    setNf({ customer: String(viewRow.customer), shipTo: String(viewRow.shipTo), due: String(viewRow.due), priority: 'Normal' })
                    setEditId(String(viewRow.id)); setViewRow(null); setShow(true)
                  }}>✎ Edit order</button>
                )}
                <button className="btn" onClick={() => setViewRow(null)}>Close</button>
              </div>
            }>
            <div className="so-steps">
              {FLOW.map((st, i) => (
                <div key={st} className={`so-step ${i < cur ? 'done' : ''} ${i === cur ? 'cur' : ''}`}>
                  <span className="bar" />
                  <span className="dot" />
                  {st}
                </div>
              ))}
            </div>
            <div className="so-tiles">
              <div className="so-tile"><small>Units</small><b>{viewRow.units}</b></div>
              <div className="so-tile"><small>Lines</small><b>{viewRow.lines}</b></div>
              <div className="so-tile"><small>Due date</small><b>{viewRow.due}</b></div>
              <div className="so-tile"><small>Status</small><b><Badge>{String(viewRow.status)}</Badge></b></div>
            </div>
            <div className="grid cols-2" style={{ alignItems: 'stretch' }}>
              <div className="so-sec">
                <h4><Icon name="user" size={14} /> Order</h4>
                <div className="so-row"><span>Customer</span><b>{viewRow.customer}</b></div>
                <div className="so-row"><span>Ship to</span><b>{viewRow.shipTo}</b></div>
                <div className="so-row"><span>Allocation</span><span>FEFO — reserved against open lots</span></div>
                <div className="so-row"><span>Priority</span><span>Normal</span></div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="so-sec">
                  <h4><Icon name="doc" size={14} /> Linked documents</h4>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span className="doc-chip"><Icon name="layers" size={13} /> PCK-{String(viewRow.id).slice(2)}</span>
                    <span className="doc-chip"><Icon name="truck" size={13} /> DC/26-27/{String(viewRow.id).slice(2)}</span>
                  </div>
                </div>
                <div className="so-bill">
                  <small>Billing on dispatch (auto · rate card)</small>
                  <b>₹{(+viewRow.units * 15).toLocaleString('en-IN')}</b>
                  <span className="muted">{viewRow.units} cartons × ₹15 / carton</span>
                </div>
              </div>
            </div>
          </TxnModal>
        )
      })()}

      {show && (
        <TxnModal ico="doc" title={editId ? `Edit Sales Order — ${editId}` : 'New Sales Order'} onClose={() => { setShow(false); setEditId(null) }}
          footer={<TxnFooter onClose={() => { setShow(false); setEditId(null) }} onDraft={editId ? undefined : () => add('Draft')} onPost={() => add('Allocated')} postLabel={editId ? 'Update order' : 'Post & allocate'} />}>
          <SecTitle>Order details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="field"><label>Reference no.</label><input value={editId ?? 'SO0022'} disabled /></div>
            <CField label="Customer *" value={nf.customer} onChange={set('customer')}
              options={['C001 · ABC Electronics', 'C002 · XYZ Medical', 'C003 · Sunrise Foods']} />
            <CField label="Ship to *" value={nf.shipTo} onChange={set('shipTo')} placeholder="Consignee, city" />
            <CField label="Due date *" value={nf.due} onChange={set('due')} type="date" />
            <CField label="Priority" value={nf.priority} onChange={set('priority')} options={['Normal', 'High', 'Urgent']} />
            <CField label="Allocation" value="FEFO (expiry first)" onChange={() => {}} options={['FEFO (expiry first)', 'FIFO']} />
          </div>
          <SecTitle>Line items</SecTitle>
          <LineItems />
          <TermsBlock />
        </TxnModal>
      )}
    </>
  )
}
