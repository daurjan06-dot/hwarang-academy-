import React from 'react'
import { bracketMatches, bracketPlaces, POINTS } from '../lib/brackets.js'
import { catLabel, wcLabel, genderLabel } from '../lib/categories.js'
import { Modal, Medal, fmtDate, Empty } from '../ui.jsx'

export default function AthleteHistory({ ctx, athleteId, onClose }) {
  const { data, athleteById, profileById, regById, cats } = ctx
  const a = athleteById[athleteId]
  if (!a) return null
  const regs = data.registrations.filter((r) => r.athlete_id === a.id)
  const comps = data.competitions.filter((c) => regs.some((r) => r.competition_id === c.id))
    .sort((x, y) => String(y.date).localeCompare(String(x.date)))
  let total = 0, wins = 0, losses = 0

  const rows = comps.map((c) => {
    const reg = regs.find((r) => r.competition_id === c.id)
    const br = data.brackets.find((b) => b.competition_id === c.id && (b.seeds || []).includes(reg.id))
    const wd = br?.withdrawn?.[reg.id]
    const place = br ? bracketPlaces(br)[reg.id] : null
    if (place) total += POINTS[place]
    const fights = br ? bracketMatches(br).filter((m) => m.a && m.b && (m.a === reg.id || m.b === reg.id)) : []
    for (const m of fights) if (m.winner && !m.walkover) m.winner === reg.id ? wins++ : losses++
    return { c, reg, br, place, fights, wd }
  })

  return (
    <Modal title={a.full_name} onClose={onClose}>
      {a.photo && <img className="hist-photo" src={a.photo} alt={a.full_name} />}
      <div className="muted small mb">
        {a.belt && <b>{a.belt} · </b>}{a.birth_year || '?'} ж.т. · {genderLabel(a.gender)} · {a.weight || '?'} кг · тренері: {profileById[a.coach_id]?.full_name}
      </div>
      {rows.map(({ c, reg, place, fights, wd }) => (
        <div key={c.id} className="hist">
          <div className="hist-head">
            <div>
              <b>{c.name}</b>
              <div className="muted small">{fmtDate(c.date)} · {catLabel(cats.find((x) => x.id === reg.category_id))} · {wcLabel(reg.weight_class)}</div>
            </div>
            {place ? <Medal place={place} /> : wd ? <span className="wd-tag">{wd}</span> : <span className="muted small">—</span>}
          </div>
          {fights.map((m) => {
            const opp = regById[m.a === reg.id ? m.b : m.a]
            const won = m.winner === reg.id
            return (
              <div key={m.key} className="hist-fight">
                <span className="muted small">{m.title}</span>
                <span>vs {athleteById[opp?.athlete_id]?.full_name}</span>
                {m.winner ? <span className={won ? 'tag-win' : 'tag-lose'}>{won ? 'Жеңді' : 'Жеңілді'}{m.walkover ? ' (W.O.)' : ''}</span> : <span className="muted small">күтілуде</span>}
              </div>
            )
          })}
        </div>
      ))}
      {!rows.length && <Empty>Әзірге жарысқа қатыспаған</Empty>}
      {rows.length > 0 && (
        <div className="stats">
          <div><b>{total}</b><span>балл</span></div>
          <div className="ok"><b>{wins}</b><span>жеңіс</span></div>
          <div className="bad"><b>{losses}</b><span>жеңіліс</span></div>
        </div>
      )}
    </Modal>
  )
}
