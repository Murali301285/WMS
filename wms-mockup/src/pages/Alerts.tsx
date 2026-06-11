import { useState } from 'react'
import { PageHead, DataTable, Tabs, MockNote } from '../components'
import { alerts } from '../mockData'

const rules = [
  { event: 'ASN created / vehicle at gate', email: '✓ Live', sms: 'Planned', wa: 'Planned', to: 'Warehouse + Customer' },
  { event: 'GRN complete / discrepancy', email: '✓ Live', sms: 'Planned', wa: 'Planned', to: 'Customer contact' },
  { event: 'Low stock (below reorder level)', email: '✓ Live', sms: 'Planned', wa: '—', to: 'Customer contact' },
  { event: 'Lot expiry ≤ 90 / 30 days', email: '✓ Live', sms: '—', wa: 'Planned', to: 'Customer + WH Manager' },
  { event: 'Order dispatched (DO + EWB)', email: '✓ Live', sms: 'Planned', wa: 'Planned', to: 'Customer + consignee' },
  { event: 'Delivered + POD', email: '✓ Live', sms: 'Planned', wa: 'Planned', to: 'Customer' },
  { event: 'Invoice generated', email: '✓ Live', sms: '—', wa: '—', to: 'Customer billing' },
]

export default function Alerts() {
  const [tab, setTab] = useState('Alert Rules')
  return (
    <>
      <PageHead title="Alerts & Notifications" sub="Email live at launch — SMS & WhatsApp ship later on the same pluggable channel layer" />
      <Tabs tabs={['Alert Rules', 'Sent Log']} active={tab} onChange={setTab} />
      {tab === 'Alert Rules' && (<>
        <MockNote>one notification service, channel adapters: Email (SMTP/SES) now; SMS (MSG91/Twilio) and WhatsApp Business API toggle on per customer later — no rework.</MockNote>
        <DataTable cols={[
          { key: 'event', label: 'Trigger Event' }, { key: 'email', label: 'Email' },
          { key: 'sms', label: 'SMS' }, { key: 'wa', label: 'WhatsApp' }, { key: 'to', label: 'Recipients' },
        ]} rows={rules} />
      </>)}
      {tab === 'Sent Log' && (
        <DataTable cols={[
          { key: 'at', label: 'Time' }, { key: 'type', label: 'Type' },
          { key: 'channel', label: 'Channel(s)' }, { key: 'to', label: 'To', mono: true },
          { key: 'msg', label: 'Message' }, { key: 'status', label: 'Status', badge: true },
        ]} rows={alerts} />
      )}
    </>
  )
}
