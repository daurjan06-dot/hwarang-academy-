import React, { useState } from 'react'
import { computeRating } from '../lib/brackets.js'
import { Tabs, Empty, Avatar } from '../ui.jsx'
import { exportRatingExcel } from '../lib/exports.js'

export default function Rating({ ctx }) {
  const { data, athleteById, profileById, me } = ctx
  const [who, setWho] = useState('athletes')
  const [compId, setCompId] = useState('')
  const [year, setYear] = useState('')
  const years = [...new Set(data.competitions.map((c) => c.date?.slice(0, 4)).filter(Boolean))].sort().reverse()

  let rating
  if (compId) rating = computeRating(data, compId)
  else if (year) {
    const ids = new Set(data.competitions.filter((c) => c.date?.startsWith(year)).map((c) => c.id))
    rating = computeRating({ ...data, brackets: data.brackets.filter((b) => ids.has(b.competition_id)) })
  } else rating = computeRating(data)
  const list = rating[who]

  return (
    <div>
      <div className="page-head">
        <h2>Рейтинг</h2>
        <button className="btn ghost sm" onClick={() => ctx.run(() => exportRatingExcel(ctx, rating, compId ? data.competitions.find((c) => c.id === compId)?.name : year || 'жалпы'))}>📊 Excel</button>
      </div>
      <div className="points-legend">🥇 1-орын = 3 балл · 🥈 2-орын = 2 балл · 🥉 3-орын = 1 балл</div>
      <Tabs value={who} onChange={setWho} items={[{ value: 'athletes', label: 'Спортшылар' }, { value: 'coaches', label: 'Тренерлер' }]} />
      <div className="row mb">
        <select value={year} onChange={(e) => { setYear(e.target.value); setCompId('') }}>
          <option value="">Барлық жылдар</option>
          {years.map((y) => <option key={y} value={y}>{y} жыл</option>)}
        </select>
        <select value={compId} onChange={(e) => setCompId(e.target.value)}>
          <option value="">Барлық жарыстар</option>
          {data.competitions.filter((c) => !year || c.date?.startsWith(year)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {!list.length && <Empty>Әзірге нәтиже жоқ</Empty>}
      {list.map((r, i) => {
        const a = who === 'athletes' ? athleteById[r.id] : null
        const name = a ? a.full_name : profileById[r.id]?.full_name || '—'
        const mine = a ? a.coach_id === me.id : r.id === me.id
        return (
          <div key={r.id} className={'card rank-row' + (mine ? ' mine' : '') + (i < 3 ? ` top${i + 1}` : '')}>
            <div className="rank">{i + 1}</div>
            <Avatar name={name} photo={a?.photo} />
            <div className="rank-text">
              {a ? <button className="name-btn" onClick={() => ctx.openHistory(a.id)}>{name}</button> : <b>{name}</b>}
              <div className="muted small">
                {a ? profileById[a.coach_id]?.full_name : 'тренер'} · 🥇{r[1]} 🥈{r[2]} 🥉{r[3]}
              </div>
            </div>
            <div className="pts"><b>{r.points}</b><span>балл</span></div>
          </div>
        )
      })}
    </div>
  )
}
