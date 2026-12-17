import React, { useState } from 'react'
import { api } from '../lib/db.js'
import { catLabel, wcLabel, genderLabel, weightClasses } from '../lib/categories.js'
import { Chips, Empty } from '../ui.jsx'
import ReceiptButton from './Receipt.jsx'
import { CoachListPrint } from './Print.jsx'

export default function ParticipantsTab({ ctx, comp }) {
  const { data, cats, athleteById, profileById, isAdmin, me, run } = ctx
  const regs = data.registrations.filter((r) => r.competition_id === comp.id)
  const used = cats.filter((c) => regs.some((r) => r.category_id === c.id))
  const [catId, setCatId] = useState(used[0]?.id)
  const cat = cats.find((c) => c.id === catId) || used[0]
  const paidCount = regs.filter((r) => r.paid).length
  const [print, setPrint] = useState(false)

  if (!regs.length) return <Empty>Әзірге ешкім тіркелмеген</Empty>
  const inCat = regs.filter((r) => r.category_id === cat?.id)
  const wcs = weightClasses(cat).filter((w) => inCat.some((r) => r.weight_class === w))

  return (
    <div>
      <div className="stats">
        <div><b>{regs.length}</b><span>барлығы</span></div>
        <div className="ok"><b>{paidCount}</b><span>төледі</span></div>
        <div className="bad"><b>{regs.length - paidCount}</b><span>төлемеді</span></div>
      </div>
      <button className="btn ghost full mb" onClick={() => setPrint(true)}>🖨 Тренерлер бойынша тізім (PDF)</button>
      {print && <CoachListPrint ctx={ctx} comp={comp} onClose={() => setPrint(false)} />}
      <Chips value={cat?.id} onChange={setCatId}
        items={used.map((c) => ({ value: c.id, label: catLabel(c), count: regs.filter((r) => r.category_id === c.id).length }))} />
      {wcs.map((w) => {
        const list = inCat.filter((r) => r.weight_class === w)
          .sort((a, b) => a.gender.localeCompare(b.gender) || athleteById[a.athlete_id]?.full_name.localeCompare(athleteById[b.athlete_id]?.full_name))
        return (
          <div key={w} className="card list-card">
            <div className="list-head">{wcLabel(w)} <span className="muted">· {list.length} бала</span></div>
            {list.map((r) => {
              const a = athleteById[r.athlete_id]
              const canEdit = isAdmin || (a?.coach_id === me.id && comp.status === 'registration')
              return (
                <div key={r.id} className="list-row">
                  <div>
                    <button className="name-btn" onClick={() => ctx.openHistory(a.id)}>{a?.full_name}</button>
                    <div className="muted small">{genderLabel(r.gender)} · {a?.birth_year} · {r.weight || '?'} кг{a?.belt && ` · ${a.belt}`} · {profileById[a?.coach_id]?.full_name}</div>
                  </div>
                  <div className="row">
                  <ReceiptButton ctx={ctx} reg={r} canEdit={isAdmin || a?.coach_id === me.id} compact />
                  <label className={'paid' + (r.paid ? ' on' : '')}>
                    <input type="checkbox" checked={!!r.paid} disabled={!canEdit}
                      onChange={() => run(() => api.update('registrations', r.id, { paid: !r.paid }))} />
                    {r.paid ? 'Төледі' : 'Төлемеді'}
                  </label>
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
