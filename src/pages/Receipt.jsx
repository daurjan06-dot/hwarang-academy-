import React, { useEffect, useState } from 'react'
import { api } from '../lib/db.js'
import { Modal, FilePick, receiptFile, ask } from '../ui.jsx'

/** Взнос чегі: жүктеу / көру / өшіру */
export default function ReceiptButton({ ctx, reg, canEdit, compact }) {
  const has = ctx.data.receiptIds?.includes(reg.id)
  const [open, setOpen] = useState(false)

  const upload = (file) => ctx.run(async () => {
    const { data, mime } = await receiptFile(file)
    await api.saveReceipt(reg.id, data, mime)
    if (!reg.paid) { try { await api.update('registrations', reg.id, { paid: true }) } catch {} }
  }, 'Чек жүктелді')

  if (!has) return canEdit
    ? <FilePick accept="image/*,application/pdf" onFile={upload} className="btn ghost sm receipt-btn">📎 {compact ? 'Чек' : 'Чек жүктеу'}</FilePick>
    : compact ? <span className="muted small">чек жоқ</span> : null

  return (
    <>
      <button className="btn sm receipt-btn has" onClick={() => setOpen(true)}>🧾 Чек</button>
      {open && <ReceiptModal ctx={ctx} reg={reg} canEdit={canEdit} onUpload={upload} onClose={() => setOpen(false)} />}
    </>
  )
}

function ReceiptModal({ ctx, reg, canEdit, onUpload, onClose }) {
  const [rc, setRc] = useState(undefined)
  const [url, setUrl] = useState(null)
  const a = ctx.athleteById[reg.athlete_id]

  useEffect(() => {
    let u
    api.getReceipt(reg.id).then(async (r) => {
      setRc(r)
      if (r?.mime === 'application/pdf') { const b = await (await fetch(r.data)).blob(); u = URL.createObjectURL(b); setUrl(u) }
    }).catch(() => setRc(null))
    return () => u && URL.revokeObjectURL(u)
  }, [reg.id])

  const del = async () => {
    if (!(await ask('Чекті өшіру керек пе?'))) return
    ctx.run(async () => { await api.removeReceipt(reg.id); onClose() }, 'Чек өшірілді')
  }

  return (
    <Modal title={`Чек · ${a?.full_name || ''}`} onClose={onClose}>
      {rc === undefined && <div className="spinner" />}
      {rc === null && <div className="empty">Чек табылмады</div>}
      {rc && rc.mime !== 'application/pdf' && <img className="receipt-img" src={rc.data} alt="чек" />}
      {rc && rc.mime === 'application/pdf' && url && (
        <>
          <iframe className="receipt-pdf" src={url} title="чек" />
          <a className="btn ghost" href={url} target="_blank" rel="noreferrer">PDF-ті ашу</a>
        </>
      )}
      {rc && <div className="muted small mt">Жүктелді: {new Date(rc.uploaded_at).toLocaleString('ru-RU')}</div>}
      {canEdit && (
        <div className="row mt">
          <FilePick accept="image/*,application/pdf" onFile={(f) => { onUpload(f); onClose() }} className="btn ghost grow">Ауыстыру</FilePick>
          <button className="btn danger grow" onClick={del}>Өшіру</button>
        </div>
      )}
    </Modal>
  )
}
