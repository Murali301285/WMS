import { useState } from 'react'
import { PageHead, DataTable, Tabs, Stat, CField, MockNote } from '../components'
import { TxnModal, TxnFooter, SecTitle, LineItems, TermsBlock } from '../txn'
import { billingTxns, invoices, rateCard } from '../mockData'

export default function Billing() {
  const [tab, setTab] = useState('Daily Transactions')
  const [list, setList] = useState([...invoices])
  const [show, setShow] = useState(false)
  const [showGen, setShowGen] = useState(false)
  const [gf, setGf] = useState({ period: 'June 2026', scope: 'All customers', email: true })
  const runGen = () => {
    const rows = [
      { id: 'CL/INV/26-27/0484', customer: 'C001 · ABC Electronics', period: gf.period, storage: '₹18,750', txn: '₹7,940', gst: '₹4,804', total: '₹31,494', status: 'Draft' },
      { id: 'CL/INV/26-27/0485', customer: 'C002 · XYZ Medical', period: gf.period, storage: '₹36,480', txn: '₹5,890', gst: '₹7,627', total: '₹49,997', status: 'Draft' },
      { id: 'CL/INV/26-27/0486', customer: 'C003 · Sunrise Foods', period: gf.period, storage: '₹9,000', txn: '₹3,960', gst: '₹2,333', total: '₹15,293', status: 'Draft' },
    ]
    setList(l => [...(gf.scope === 'All customers' ? rows : rows.slice(0, 1)), ...l])
    setShowGen(false)
  }
  const [nf, setNf] = useState({ customer: 'C001 · ABC Electronics', date: '', due: '' })
  const set = (k: string) => (v: string) => setNf(x => ({ ...x, [k]: v }))
  const add = (status: string) => {
    if (!nf.date) return alert('Invoice date is required')
    setList(l => [{ id: 'CL/INV/26-27/0483', customer: nf.customer, period: 'June 2026 (manual)', storage: '—', txn: '—', gst: 'auto', total: '₹—', status }, ...l])
    setShow(false)
  }
  return (
    <>
      <PageHead title="Billing Engine" sub="Storage billed nightly on occupied locations; activities billed per transaction; monthly GST invoice" actions={<><button className="btn" onClick={() => setShow(true)}>+ Manual invoice</button><button className="btn primary" onClick={() => setShowGen(true)}>Generate Monthly Invoices</button></>} />
      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        <Stat label="MTD Billed" value="₹48,720" />
        <Stat label="Unbilled (June)" value="₹5,541" />
        <Stat label="Overdue Invoices" value="0" />
        <Stat label="Avg Revenue / Pallet / Day" value="₹27.4" />
      </div>
      <Tabs tabs={['Daily Transactions', 'Invoices', 'Rate Cards']} active={tab} onChange={setTab} />

      {tab === 'Daily Transactions' && (<>
        <MockNote>each WMS event (GRN, dispatch, kit, split) auto-creates a billing transaction; nightly job adds storage lines from location snapshots.</MockNote>
        <DataTable cols={[
          { key: 'date', label: 'Date' }, { key: 'customer', label: 'Customer', mono: true },
          { key: 'activity', label: 'Activity' }, { key: 'detail', label: 'Detail' },
          { key: 'amount', label: 'Amount (₹)', num: true },
        ]} rows={billingTxns} />
      </>)}

      {tab === 'Invoices' && (
        <DataTable cols={[
          { key: 'id', label: 'Invoice #', mono: true }, { key: 'customer', label: 'Customer' },
          { key: 'period', label: 'Period' }, { key: 'storage', label: 'Storage', num: true },
          { key: 'txn', label: 'Transactions', num: true }, { key: 'gst', label: 'GST 18%', num: true },
          { key: 'total', label: 'Total', num: true }, { key: 'status', label: 'Status', badge: true },
        ]} rows={list} />
      )}

      {tab === 'Rate Cards' && (<>
        <MockNote>maker-checker: rate changes need approval; effective-dated so past invoices are never silently altered.</MockNote>
        <DataTable cols={[
          { key: 'activity', label: 'Activity' }, { key: 'C001', label: 'C001 · ABC', num: true },
          { key: 'C002', label: 'C002 · XYZ', num: true }, { key: 'C003', label: 'C003 · Sunrise', num: true },
        ]} rows={rateCard} />
      </>)}

      {show && (
        <TxnModal ico="rupee" title="New Invoice (manual)" onClose={() => setShow(false)}
          footer={<TxnFooter onClose={() => setShow(false)} onDraft={() => add('Draft')} onPost={() => add('Sent')} postLabel="Post invoice" />}>
          <SecTitle>Invoice details</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="field"><label>Invoice no.</label><input value="CL/INV/26-27/0483" disabled /></div>
            <CField label="Customer *" value={nf.customer} onChange={set('customer')}
              options={['C001 · ABC Electronics', 'C002 · XYZ Medical', 'C003 · Sunrise Foods']} />
            <CField label="Invoice date *" value={nf.date} onChange={set('date')} type="date" />
            <CField label="Due date" value={nf.due} onChange={set('due')} type="date" />
            <div className="field"><label>Place of supply</label><input defaultValue="Karnataka (29)" /></div>
          </div>
          <SecTitle>Line items</SecTitle>
          <LineItems />
          <TermsBlock />
        </TxnModal>
      )}

      {showGen && (
        <TxnModal ico="rupee" title="Generate Monthly Invoices" onClose={() => setShowGen(false)}
          footer={<TxnFooter onClose={() => setShowGen(false)} onPost={runGen} postLabel="Generate invoices (Draft)" />}>
          <SecTitle>Billing run</SecTitle>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <CField label="Billing period *" value={gf.period} onChange={v => setGf(s2 => ({ ...s2, period: v }))}
              options={['June 2026', 'May 2026', 'April 2026']} />
            <CField label="Customers" value={gf.scope} onChange={v => setGf(s2 => ({ ...s2, scope: v }))}
              options={['All customers', 'C001 · ABC Electronics', 'C002 · XYZ Medical', 'C003 · Sunrise Foods']} />
            <div className="field"><label>Rate card</label><input value="Effective-dated per customer (auto)" disabled /></div>
            <div className="field"><label>GST</label><input value="18% — per HSN/SAC (auto)" disabled /></div>
          </div>
          <SecTitle>Include</SecTitle>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 8, cursor: 'pointer' }}>
            <input type="checkbox" defaultChecked /> Storage charges (nightly occupied-location snapshots)
          </label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 8, cursor: 'pointer' }}>
            <input type="checkbox" defaultChecked /> Transaction charges (receiving, dispatch, kitting, break bulk)
          </label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
            <input type="checkbox" checked={gf.email} onChange={e => setGf(s2 => ({ ...s2, email: e.target.checked }))} /> Email draft invoices to customers for review
          </label>
          <SecTitle>Preview (unbilled to date)</SecTitle>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Customer</th><th className="num">Storage</th><th className="num">Transactions</th><th className="num">GST 18%</th><th className="num">Total</th></tr></thead>
              <tbody>
                <tr><td>C001 · ABC Electronics</td><td className="num">₹18,750</td><td className="num">₹7,940</td><td className="num">₹4,804</td><td className="num"><b>₹31,494</b></td></tr>
                <tr><td>C002 · XYZ Medical</td><td className="num">₹36,480</td><td className="num">₹5,890</td><td className="num">₹7,627</td><td className="num"><b>₹49,997</b></td></tr>
                <tr><td>C003 · Sunrise Foods</td><td className="num">₹9,000</td><td className="num">₹3,960</td><td className="num">₹2,333</td><td className="num"><b>₹15,293</b></td></tr>
              </tbody>
            </table>
          </div>
        </TxnModal>
      )}
    </>
  )
}
