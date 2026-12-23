import React, { useState } from 'react'
import { api } from '../lib/db.js'
import { fmtDate, statusLabel, Tabs, ask } from '../ui.jsx'
import RegisterTab from './RegisterTab.jsx'
import ParticipantsTab from './ParticipantsTab.jsx'
import BracketsTab from './BracketsTab.jsx'
import FeeTab from './FeeTab.jsx'
import { exportCompetitionExcel } from '../lib/exports.js'

export default function CompetitionView({ ctx, comp, onBack }) {
  const { isAdmin, run } = ctx
  const [tab, setTab] = useState(comp.status === 'registration' ? 'register' : 'brackets')
  const [edit, setEdit] = useState(false)
  const [f, setF] = useState({ name: comp.name, date: comp.date || '', fee: comp.fee || '' })

  const save = () => run(async () => {
    await api.update('competitions', comp.id, { name: f.name.trim(), date: f.date, fee: Number(String(f.fee).replace(/\D/g, '')) || 0 })
    setEdit(false)
  }, 'Сақталды')
  const setStatus = (status) => run(() => api.update('competitions', comp.id, { status }), statusLabel[status])
  const del = async () => {
    if (!await ask('Жарысты толық өшіру керек пе? Тіркеулер мен сеткалар да өшеді.')) return
    run(async () => { await api.remove('competitions', comp.id); onBack() }, 'Өшірілді')
  }

  return (
    <div>
      <button className="btn link back" onClick={onBack}>‹ Жарыстар</button>
      <div className="comp-hero">
        {!edit ? (
          <>
            <h2>{comp.name}</h2>
            <div className="hero-meta">
              <span>📅 {fmtDate(comp.date)}</span>
              <span className={`badge s-${comp.status}`}>{statusLabel[comp.status]}</span>
              {comp.fee > 0 && <span>💳 {Number(comp.fee).toLocaleString('ru-RU')} ₸</span>}
            </div>
          </>
        ) : (
          <div className="form">
            <label>Атауы<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
            <label>Күні<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
            <label>Взнос, бір бала үшін (₸)<input inputMode="numeric" value={f.fee} onChange={(e) => setF({ ...f, fee: e.target.value.replace(/\D/g, '') })} placeholder="5000" /></label>
            <div className="row">
              <button className="btn gold sm" onClick={save}>Сақтау</button>
              <button className="btn ghost sm" onClick={() => setEdit(false)}>Болдырмау</button>
            </div>
          </div>
        )}
        {isAdmin && !edit && (
          <div className="admin-bar">
            <button className="btn ghost sm" onClick={() => setEdit(true)}>✎ Өзгерту</button>
            {comp.status !== 'registration' && <button className="btn ghost sm" onClick={() => setStatus('registration')}>Тіркеуді ашу</button>}
            {comp.status === 'registration' && <button className="btn gold sm" onClick={() => setStatus('closed')}>Тіркеуді жабу</button>}
            {comp.status === 'closed' && <button className="btn gold sm" onClick={() => setStatus('finished')}>Жарысты аяқтау</button>}
            <button className="btn ghost sm" onClick={() => run(() => exportCompetitionExcel(ctx, comp))}>📊 Excel</button>
            <button className="btn danger sm" onClick={del}>Өшіру</button>
          </div>
        )}
      </div>
      <Tabs value={tab} onChange={setTab} items={[
        { value: 'register', label: 'Тіркеу' },
        { value: 'participants', label: 'Қатысушылар' },
        { value: 'brackets', label: 'Сеткалар' },
        { value: 'fee', label: 'Взнос' },
      ]} />
      {tab === 'register' && <RegisterTab ctx={ctx} comp={comp} />}
      {tab === 'participants' && <ParticipantsTab ctx={ctx} comp={comp} />}
      {tab === 'brackets' && <BracketsTab ctx={ctx} comp={comp} />}
      {tab === 'fee' && <FeeTab ctx={ctx} comp={comp} />}
    </div>
  )
}
