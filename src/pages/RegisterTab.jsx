import React, { useState } from 'react'
import { api } from '../lib/db.js'
import { suggestCategory, suggestWeight, weightClasses, catLabel, wcLabel, genderLabel } from '../lib/categories.js'
import { Avatar, Empty, ask } from '../ui.jsx'
import ReceiptButton from './Receipt.jsx'

export default function RegisterTab({ ctx, comp }) {
  const { data, me, isAdmin, cats, run } = ctx
  const [all, setAll] = useState(false)
  const [q, setQ] = useState('')
  const open = comp.status === 'registration' || isAdmin

  const athletes = data.athletes
    .filter((a) => (all && isAdmin) || a.coach_id === me.id)
    .filter((a) => a.full_name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.full_name.localeCompare(b.full_name))
  const regOf = (a) => data.registrations.find((r) => r.competition_id === comp.id && r.athlete_id === a.id)
  const count = athletes.filter(regOf).length

  return (
    <div>
      {comp.status !== 'registration' && (
        <div className="notice">Тіркеу жабық.{isAdmin ? ' Сіз главный тренер ретінде өзгерте аласыз.' : ''}</div>
      )}
      <div className="toolbar">
        <input className="search" placeholder="Іздеу..." value={q} onChange={(e) => setQ(e.target.value)} />
        {isAdmin && (
          <label className="switch"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Барлық балалар</label>
        )}
      </div>
      <div className="muted small mb">Тіркелді: {count} / {athletes.length}</div>
      {!athletes.length && <Empty>Балалар жоқ. Алдымен «Балаларым» бөліміне бала қосыңыз.</Empty>}
      {athletes.map((a) => (
        <RegRow key={a.id} ctx={ctx} comp={comp} a={a} reg={regOf(a)} open={open} cats={cats} run={run} showCoach={all} />
      ))}
    </div>
  )
}

function RegRow({ ctx, comp, a, reg, open, cats, run, showCoach }) {
  const sugCat = suggestCategory(cats, a.birth_year)
  const [catId, setCatId] = useState(reg?.category_id || sugCat?.id || '')
  const cat = cats.find((c) => c.id === catId)
  const [wc, setWc] = useState(reg?.weight_class || suggestWeight(cat, a.weight))
  const [editing, setEditing] = useState(false)

  const changeCat = (id) => { setCatId(id); setWc(suggestWeight(cats.find((c) => c.id === id), a.weight)) }
  const register = () => run(async () => {
    if (!catId || !wc) throw new Error('Санат пен салмақты таңдаңыз')
    const row = { category_id: catId, weight_class: wc, gender: a.gender, weight: a.weight }
    if (reg) await api.update('registrations', reg.id, row)
    else await api.insert('registrations', { ...row, competition_id: comp.id, athlete_id: a.id, paid: false })
    setEditing(false)
  }, reg ? 'Өзгертілді' : `${a.full_name} тіркелді`)
  const unregister = async () => (await ask(`${a.full_name} тіркеуден алынсын ба?`)) && run(() => api.remove('registrations', reg.id), 'Алынды')
  const togglePaid = () => run(() => api.update('registrations', reg.id, { paid: !reg.paid }))

  const regCat = reg && cats.find((c) => c.id === reg.category_id)
  return (
    <div className={'card ath-row' + (reg ? ' registered' : '')}>
      <div className="ath-main">
        <Avatar name={a.full_name} photo={a.photo} />
        <div className="ath-text">
          <button className="name-btn" onClick={() => ctx.openHistory(a.id)}>{a.full_name}</button>
          <div className="muted small">
            {a.birth_year || '?'} ж.т. · {genderLabel(a.gender)} · {a.weight || '?'} кг{a.belt && <> · {a.belt}</>}
            {showCoach && <> · {ctx.profileById[a.coach_id]?.full_name}</>}
          </div>
          {reg && !editing && <div className="reg-tag">✓ {catLabel(regCat)} · {wcLabel(reg.weight_class)}</div>}
          {!sugCat && !reg && <div className="warn small">{a.birth_year ? 'Туған жылына сәйкес санат жоқ — қолмен таңдаңыз' : 'Туған жылы толтырылмаған — «Балаларым» бөлімінде толтырыңыз'}</div>}
        </div>
      </div>
      {(!reg || editing) && open && (
        <div className="reg-form">
          <select value={catId} onChange={(e) => changeCat(e.target.value)}>
            <option value="">Санат...</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{catLabel(c)}{c.id === sugCat?.id ? ' ✓' : ''}</option>)}
          </select>
          <select value={wc} onChange={(e) => setWc(e.target.value)}>
            {weightClasses(cat).map((w) => <option key={w} value={w}>{wcLabel(w)}</option>)}
          </select>
          <button className="btn gold sm" onClick={register}>{reg ? 'Сақтау' : 'Тіркеу'}</button>
        </div>
      )}
      {reg && !editing && (
        <div className="reg-actions">
          <label className={'paid' + (reg.paid ? ' on' : '')}>
            <input type="checkbox" checked={!!reg.paid} disabled={!open} onChange={togglePaid} /> Взнос төледі
          </label>
          <ReceiptButton ctx={ctx} reg={reg} canEdit compact />
          {open && <button className="btn ghost sm" onClick={() => setEditing(true)}>✎</button>}
          {open && <button className="btn danger sm" onClick={unregister}>✕</button>}
        </div>
      )}
    </div>
  )
}
