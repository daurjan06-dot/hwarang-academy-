import React, { useState } from 'react'
import { api } from '../lib/db.js'
import { fmtDate, statusLabel, Empty } from '../ui.jsx'
import CompetitionView from './CompetitionView.jsx'

export default function Competitions({ ctx }) {
  const { data, isAdmin, run } = ctx
  const [openId, setOpenId] = useState(null)
  const [adding, setAdding] = useState(false)
  const [f, setF] = useState({ name: 'HWARANG CUP — ', date: '' })

  const open = data.competitions.find((c) => c.id === openId)
  if (open) return <CompetitionView ctx={ctx} comp={open} onBack={() => setOpenId(null)} />

  const list = [...data.competitions].sort((a, b) => String(b.date).localeCompare(String(a.date)))
  const add = () => run(async () => {
    if (!f.name.trim() || !f.date) throw new Error('Атауы мен күнін толтырыңыз')
    await api.insert('competitions', { name: f.name.trim(), date: f.date, status: 'registration', bracket_size: 4 })
    setAdding(false); setF({ name: 'HWARANG CUP — ', date: '' })
  }, 'Жарыс қосылды')

  return (
    <div>
      <div className="page-head">
        <h2>Жарыстар</h2>
        {isAdmin && !adding && <button className="btn gold sm" onClick={() => setAdding(true)}>+ Жаңа жарыс</button>}
      </div>
      {adding && (
        <div className="card form">
          <label>Атауы<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label>Күні<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <div className="row">
            <button className="btn gold" onClick={add}>Сақтау</button>
            <button className="btn ghost" onClick={() => setAdding(false)}>Болдырмау</button>
          </div>
        </div>
      )}
      {!list.length && <Empty>Әзірге жарыс жоқ</Empty>}
      {list.map((c) => {
        const regs = data.registrations.filter((r) => r.competition_id === c.id)
        const mine = regs.filter((r) => ctx.athleteById[r.athlete_id]?.coach_id === ctx.me.id).length
        return (
          <button key={c.id} className="card comp-card" onClick={() => setOpenId(c.id)}>
            <div className="comp-date">
              <b>{c.date ? Number(c.date.slice(8, 10)) : '?'}</b>
              <span>{fmtDate(c.date).split(' ')[1]}</span>
            </div>
            <div className="comp-info">
              <div className="comp-name">{c.name}</div>
              <div className="muted small">{fmtDate(c.date)} · {regs.length} қатысушы · менікі: {mine}</div>
              <span className={`badge s-${c.status}`}>{statusLabel[c.status]}</span>
            </div>
            <span className="chev">›</span>
          </button>
        )
      })}
    </div>
  )
}
