import React from 'react'
import { createPortal } from 'react-dom'
import logo from './assets/logo.png'

export const Logo = ({ size = 44 }) => <img src={logo} alt="HWARANG" style={{ height: size }} className="logo" />

export function Avatar({ name, photo, big }) {
  if (photo) return <img className={'avatar photo' + (big ? ' big' : '')} src={photo} alt={name} />
  const ini = (name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  return <div className={'avatar' + (big ? ' big' : '')}>{ini}</div>
}

export const Medal = ({ place }) =>
  place ? <span className={`medal m${place}`} title={`${place}-орын`}>{place}</span> : null

export function Chips({ items, value, onChange }) {
  return (
    <div className="chips">
      {items.map((it) => (
        <button key={it.value} className={'chip' + (it.value === value ? ' active' : '')} onClick={() => onChange(it.value)}>
          {it.label}
          {it.count != null && <span className="chip-count">{it.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Tabs({ items, value, onChange }) {
  return (
    <div className="tabs">
      {items.map((it) => (
        <button key={it.value} className={'tab' + (it.value === value ? ' active' : '')} onClick={() => onChange(it.value)}>
          {it.label}
        </button>
      ))}
    </div>
  )
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export const Empty = ({ children }) => <div className="empty">{children}</div>

const I = (d) => (p) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>{d}</svg>
)
export const Icons = {
  trophy: I(<><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></>),
  users: I(<><circle cx="9" cy="8" r="4" /><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1" /><path d="M16 4a4 4 0 0 1 0 8M22 21v-1a6 6 0 0 0-4-5.6" /></>),
  star: I(<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />),
  user: I(<><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a7 7 0 0 1 16 0v1" /></>),
}

export const statusLabel = { registration: 'Тіркеу ашық', closed: 'Тіркеу жабық', finished: 'Аяқталды' }

export function fmtDate(d) {
  if (!d) return ''
  const m = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан']
  const [y, mo, da] = d.split('-').map(Number)
  return `${da} ${m[mo - 1]} ${y}`
}

// Сайттың өз «Иә / Жоқ» терезесі (браузердің confirm() орнына)
import { createRoot } from 'react-dom/client'
export function ask(text) {
  return new Promise((resolve) => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const root = createRoot(el)
    const done = (v) => { root.unmount(); el.remove(); resolve(v) }
    root.render(
      <div className="modal-bg center-modal" onClick={() => done(false)}>
        <div className="modal ask" onClick={(e) => e.stopPropagation()}>
          <p>{text}</p>
          <div className="row">
            <button className="btn ghost grow" onClick={() => done(false)}>Жоқ</button>
            <button className="btn gold grow" autoFocus onClick={() => done(true)}>Иә</button>
          </div>
        </div>
      </div>
    )
  })
}

// ===== Суреттер =====
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Суретті ашу мүмкін болмады')) }
    img.src = url
  })
}

/** 3×4 фото: ортасынан қиып, 300×400 JPEG */
export async function photo3x4(file) {
  const img = await loadImage(file)
  const W = 300, H = 400, r = 3 / 4
  let sw = img.naturalWidth, sh = img.naturalHeight
  if (sw / sh > r) sw = sh * r; else sh = sw / r
  const sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2
  const c = document.createElement('canvas'); c.width = W; c.height = H
  c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, W, H)
  return c.toDataURL('image/jpeg', 0.82)
}

/** Чек: сурет болса — кішірейтеміз, PDF болса — сол күйі */
export async function receiptFile(file) {
  if (file.type === 'application/pdf') {
    if (file.size > 3 * 1024 * 1024) throw new Error('PDF 3 МБ-тан аспауы керек')
    const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file) })
    return { data, mime: 'application/pdf' }
  }
  const img = await loadImage(file)
  const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height)
  return { data: c.toDataURL('image/jpeg', 0.75), mime: 'image/jpeg' }
}

/** Файл таңдау батырмасы */
export function FilePick({ accept, onFile, className = 'btn ghost sm', children }) {
  const ref = React.useRef()
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current.click()}>{children}</button>
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; f && onFile(f) }} />
    </>
  )
}

// ===== Басып шығару / PDF =====
export function PrintSheet({ title, onClose, children }) {
  React.useEffect(() => { document.body.classList.add('printing'); return () => document.body.classList.remove('printing') }, [])
  return createPortal(
    <div className="print-root">
      <div className="print-toolbar">
        <button className="btn gold" onClick={() => { try { window.print() } catch {} }}>🖨 Басып шығару / PDF</button>
        <button className="btn ghost" onClick={onClose}>Жабу</button>
        <div className="muted small">iPhone: «Басып шығару» → «Бөлісу» → «Файлдарға сақтау» — PDF болып сақталады</div>
      </div>
      <div className="print-page">
        <div className="print-brand"><Logo size={48} /><div><b>HWARANG CUP</b><div>{title}</div></div></div>
        {children}
      </div>
    </div>,
    document.body
  )
}
