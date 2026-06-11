import { useRef, useState } from 'react'
import { PageHead } from '../components'

const inputRow: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }

export default function Profile() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState('')
  const [photoName, setPhotoName] = useState('')
  const [photoErr, setPhotoErr] = useState('')
  const [pw, setPw] = useState({ cur: '', nw: '', cf: '' })
  const mismatch = pw.cf.length > 0 && pw.nw !== pw.cf

  const onPhoto = (f: File | undefined) => {
    setPhotoErr('')
    if (!f) return
    if (!f.type.startsWith('image/')) return setPhotoErr('Only image files (JPG/PNG) are allowed')
    if (f.size > 5 * 1024 * 1024) return setPhotoErr('Image exceeds the 5 MB limit')
    const r = new FileReader()
    r.onload = () => { setPhoto(String(r.result)); setPhotoName(f.name) }
    r.readAsDataURL(f)
  }

  return (
    <>
      <PageHead
        title="My Profile"
        sub="Manage your photo, personal details and password"
        actions={<button className="btn primary">Save changes</button>}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '290px 1fr', gap: 16, alignItems: 'start' }}>
        {/* Left — identity card */}
        <div className="card" style={{ textAlign: 'center', padding: 24 }}>
          <div style={{
            width: 96, height: 96, borderRadius: '50%', overflow: 'hidden', margin: '0 auto 12px',
            background: 'linear-gradient(135deg, var(--primary-light), var(--primary-dark))',
            color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, fontWeight: 700,
          }}>
            {photo ? <img src={photo} alt="profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : 'LR'}
          </div>
          <div style={{ fontSize: 16, fontWeight: 700 }}>Lakshmi R</div>
          <div className="muted" style={{ fontSize: 13, margin: '2px 0 8px' }}>lakshmi@chinergy.in</div>
          <span className="badge blue">Warehouse Manager</span>

          <div style={{ textAlign: 'left', marginTop: 20 }}>
            <div className="field"><label>Profile photo</label></div>
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                border: '2px dashed var(--border)', borderRadius: 10, padding: '18px 12px',
                textAlign: 'center', cursor: 'pointer',
              }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>⬆ Upload profile photo</div>
              <div className="muted" style={{ fontSize: 11.5, marginTop: 4 }}>
                JPG/PNG · max 5 MB · stored on secure server (mock)
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={e => onPhoto(e.target.files?.[0])} />
            </div>
            {photoName && <div style={{ fontSize: 12.5, marginTop: 6 }}>📎 {photoName}</div>}
            {photoErr && <div className="err">⚠ {photoErr}</div>}
          </div>
        </div>

        {/* Right — details, password, security */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="blk-h">Basic details</div>
            <div style={inputRow}>
              <div className="field"><label>Full name</label><input defaultValue="Lakshmi R" /></div>
              <div className="field"><label>Email</label><input type="email" defaultValue="lakshmi@chinergy.in" /></div>
              <div className="field"><label>Phone</label><input defaultValue="+91 99860 11224" /></div>
              <div className="field"><label>Designation / Role</label><input value="Warehouse Manager" disabled /></div>
            </div>
          </div>

          <div className="card">
            <div className="blk-h">Change password</div>
            <div className="field" style={{ marginBottom: 14 }}>
              <label>Current password</label>
              <input type="password" value={pw.cur} onChange={e => setPw(p => ({ ...p, cur: e.target.value }))} />
            </div>
            <div style={inputRow}>
              <div className="field"><label>New password</label>
                <input type="password" value={pw.nw} onChange={e => setPw(p => ({ ...p, nw: e.target.value }))} /></div>
              <div className="field"><label>Confirm new password</label>
                <input type="password" value={pw.cf} onChange={e => setPw(p => ({ ...p, cf: e.target.value }))} />
                {mismatch && <div className="err">⚠ New and confirm passwords don't match</div>}
              </div>
            </div>
            <div className="note" style={{ margin: '14px 0' }}>
              🔐 Minimum 12 characters with a mix of letters, numbers and symbols. MFA remains enforced on your account.
            </div>
            <button className="btn primary" disabled={!pw.cur || !pw.nw || pw.nw !== pw.cf}>Update password</button>
          </div>

          <div className="card">
            <div className="blk-h">Security</div>
            <div className="p-row" style={{ borderBottom: 'none' }}>
              <span>
                <b>Two-factor authentication (MFA)</b><br />
                <span className="muted" style={{ fontSize: 12.5 }}>Authenticator app · enabled</span>
              </span>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge green">Enabled</span>
                <button className="btn sm">Recovery codes</button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
