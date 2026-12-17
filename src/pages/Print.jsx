import React, { useState } from 'react'
import { PrintSheet, fmtDate, statusLabel } from '../ui.jsx'
import { catLabel, wcLabel, genderLabel } from '../lib/categories.js'
import { bracketMatches, bracketPlaces } from '../lib/brackets.js'

/** Сеткаларды басып шығару */
export function BracketsPrint({ ctx, comp, brackets, onClose }) {
  const { regById, athleteById, profileById, cats } = ctx
  const ath = (regId) => athleteById[regById[regId]?.athlete_id]
  const nm = (regId) => ath(regId)?.full_name || ''
  const coach = (regId) => profileById[ath(regId)?.coach_id]?.full_name || ''

  return (
    <PrintSheet title={`${comp.name} · ${fmtDate(comp.date)} · Сеткалар`} onClose={onClose}>
      {brackets.map((br) => {
        const wd = br.withdrawn || {}
        const places = bracketPlaces(br)
        const byPlace = (p) => Object.entries(places).filter(([, x]) => x === p).map(([id]) => nm(id)).join(', ')
        return (
          <div key={br.id} className="p-bracket">
            <div className="p-head">
              <b>{catLabel(cats.find((c) => c.id === br.category_id))} · {wcLabel(br.weight_class)} · {genderLabel(br.gender)}</b>
              <span>Сетка № {br.number}</span>
            </div>
            <table className="p-table">
              <thead><tr><th>№</th><th>Аты-жөні</th><th>Туған жылы</th><th>Белбеу</th><th>Тренер</th></tr></thead>
              <tbody>
                {br.seeds.map((id, i) => (
                  <tr key={id} className={wd[id] ? 'p-wd' : ''}>
                    <td>{i + 1}</td>
                    <td>{nm(id)}{wd[id] && ` — қатыспайды (${wd[id]})`}</td>
                    <td>{ath(id)?.birth_year || ''}</td>
                    <td>{ath(id)?.belt || ''}</td>
                    <td>{coach(id)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {br.seeds.length > 1 && (
              <table className="p-table p-matches">
                <tbody>
                  {bracketMatches(br).map((m) => (
                    <tr key={m.key}>
                      <td className="p-round">{m.title}</td>
                      <td>{m.a ? nm(m.a) : '______________'}</td>
                      <td className="p-vs">—</td>
                      <td>{m.b ? nm(m.b) : '______________'}</td>
                      <td className="p-win">Жеңімпаз: {m.winner ? <b>{nm(m.winner)}{m.walkover ? ' (W.O.)' : ''}</b> : '______________'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="p-places">
              <span>🥇 1: <b>{byPlace(1) || '__________'}</b></span>
              {br.seeds.length > 1 && <span>🥈 2: <b>{byPlace(2) || '__________'}</b></span>}
              {br.seeds.length > 2 && <span>🥉 3: <b>{byPlace(3) || '__________'}</b></span>}
            </div>
          </div>
        )
      })}
    </PrintSheet>
  )
}

/** Тренерлер бойынша қатысушылар тізімі */
export function CoachListPrint({ ctx, comp, onClose }) {
  const { data, me, isAdmin, athleteById, profileById, cats } = ctx
  const regs = data.registrations.filter((r) => r.competition_id === comp.id)
  const coachIds = [...new Set(regs.map((r) => athleteById[r.athlete_id]?.coach_id))].filter(Boolean)
    .sort((a, b) => (profileById[a]?.full_name || '').localeCompare(profileById[b]?.full_name || ''))
  const [sel, setSel] = useState(isAdmin ? 'all' : me.id)
  const shown = sel === 'all' ? coachIds : [sel]
  const receipts = new Set(data.receiptIds || [])
  const catOrder = (r) => cats.findIndex((c) => c.id === r.category_id)
  const wNum = (wc) => Number(String(wc).slice(1)) + (String(wc).startsWith('+') ? 0.5 : 0)

  return (
    <PrintSheet title={`${comp.name} · ${fmtDate(comp.date)} · ${statusLabel[comp.status]}`} onClose={onClose}>
      {isAdmin && (
        <div className="print-only-screen row mb">
          <select value={sel} onChange={(e) => setSel(e.target.value)}>
            <option value="all">Барлық тренерлер (әрқайсысы бөлек бетте)</option>
            {coachIds.map((id) => <option key={id} value={id}>{profileById[id]?.full_name}</option>)}
          </select>
        </div>
      )}
      {shown.map((cid) => {
        const list = regs.filter((r) => athleteById[r.athlete_id]?.coach_id === cid)
          .sort((a, b) => catOrder(a) - catOrder(b) || wNum(a.weight_class) - wNum(b.weight_class) ||
            athleteById[a.athlete_id].full_name.localeCompare(athleteById[b.athlete_id].full_name))
        const paid = list.filter((r) => r.paid).length
        return (
          <div key={cid} className="p-coach">
            <div className="p-head"><b>Тренер: {profileById[cid]?.full_name}</b><span>{list.length} спортшы · взнос: {paid}/{list.length}</span></div>
            {!list.length && <p>Бұл жарысқа тіркелген бала жоқ.</p>}
            {list.length > 0 && (
              <table className="p-table">
                <thead><tr><th>№</th><th>Аты-жөні</th><th>Жылы</th><th>Белбеу</th><th>Санат</th><th>Салмақ</th><th>Взнос</th></tr></thead>
                <tbody>
                  {list.map((r, i) => {
                    const a = athleteById[r.athlete_id]
                    return (
                      <tr key={r.id}>
                        <td>{i + 1}</td>
                        <td>{a.full_name}</td>
                        <td>{a.birth_year || ''}</td>
                        <td>{a.belt || ''}</td>
                        <td>{cats.find((c) => c.id === r.category_id)?.name || ''} {r.gender === 'F' ? '(қ)' : ''}</td>
                        <td>{wcLabel(r.weight_class)}</td>
                        <td>{r.paid ? '✓' : '—'}{receipts.has(r.id) ? ' 🧾' : ''}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
            <div className="p-sign">Тренер қолы: ____________________</div>
          </div>
        )
      })}
    </PrintSheet>
  )
}
