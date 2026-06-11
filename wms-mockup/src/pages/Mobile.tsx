import { PageHead, MockNote } from '../components'

export default function Mobile() {
  return (
    <>
      <PageHead title="Handheld / Mobile Views" sub="Scan-first screens for floor operators — same web app, responsive; works with Bluetooth scanners or camera scan" />
      <MockNote>operators log in with PIN; big touch targets; each screen is one task. Camera scanning via html5-qrcode in the real build.</MockNote>
      <div className="phone-wrap">
        <div className="phone">
          <div className="p-head"><span>📥 Putaway</span><span>Op-2</span></div>
          <div className="p-body">
            <div className="scan-box">
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Scan HU</div>
              <input defaultValue="HU000015" />
            </div>
            <div className="kv" style={{ margin: '14px 0' }}>
              <span className="k">SKU</span><span>SUN005 · Rice 5kg</span>
              <span className="k">Qty</span><span>200 BAG</span>
              <span className="k">Put to</span><span className="mono"><b>WH01-B02-03-04</b></span>
            </div>
            <div className="scan-box">
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Scan Location</div>
              <input placeholder="WH01-…" />
            </div>
            <button className="btn primary">✓ Confirm Putaway</button>
          </div>
        </div>

        <div className="phone">
          <div className="p-head"><span>🛒 Pick — PL0034</span><span>1/2</span></div>
          <div className="p-body">
            <div className="card" style={{ marginBottom: 12, background: '#f8faff' }}>
              <div className="muted" style={{ fontSize: 12 }}>Go to</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700 }}>WH01-A01-01-02</div>
              <div style={{ marginTop: 6 }}>ABC002 · USB Cable Type-C</div>
              <div className="muted">Pick <b style={{ color: 'var(--text)' }}>120 EA</b> from HU000002</div>
            </div>
            <div className="scan-box">
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Scan Location → HU</div>
              <input placeholder="Scan…" />
            </div>
            <button className="btn primary">✓ Confirm 120</button>
            <button className="btn">⚠ Short Pick / Problem</button>
          </div>
        </div>

        <div className="phone">
          <div className="p-head"><span>🔁 Move HU</span><span>Op-1</span></div>
          <div className="p-body">
            <div className="p-row"><span>1 · HU</span><span className="mono">HU000002 ✓</span></div>
            <div className="p-row"><span>2 · From</span><span className="mono">WH01-A01-01-02 ✓</span></div>
            <div className="p-row"><span>3 · To</span><span className="muted">scan…</span></div>
            <div className="scan-box" style={{ marginTop: 14 }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Scan Destination</div>
              <input placeholder="LOC barcode" />
            </div>
            <button className="btn primary">✓ Complete Move</button>
          </div>
        </div>

        <div className="phone">
          <div className="p-head"><span>🚚 Receive — GRN</span><span>Dock 1</span></div>
          <div className="p-body">
            <div className="kv" style={{ marginBottom: 12 }}>
              <span className="k">ASN</span><span className="mono">ASN0006</span>
              <span className="k">Customer</span><span>XYZ Medical</span>
            </div>
            <div className="scan-box">
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Scan SKU EAN</div>
              <input defaultValue="8902223334441" />
            </div>
            <div className="p-row" style={{ marginTop: 10 }}><span>XYZ010 Gloves</span><b>792 / 800</b></div>
            <button className="btn">+ Log Damage (8)</button>
            <button className="btn primary">✓ Complete GRN</button>
          </div>
        </div>
      </div>
    </>
  )
}
