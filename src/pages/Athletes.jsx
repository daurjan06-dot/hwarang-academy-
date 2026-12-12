import React, { useState } from 'react'
import { api } from '../lib/db.js'
import { suggestCategory, catLabel, genderLabel } from '../lib/categories.js'
import { Avatar, Empty, Modal, ask } from '../ui.jsx'

const blank = { full_name: '', birth_year: '', gender: 'M', weight: '', city: '' }

export default function Athletes({ ctx }) {
  const { data, me, isAdmin, cats, profileById, run } = ctx
  const [all, setAll] = useState(false)
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null) // {…athlete} | blank

  const list = data.athletes
    .filter((a) => (all && isAdmin) || a.coach_id === me.id)
    .filter((a) => a.full_name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.full_name.localeCompare(b.full_name))

  const save = () => run(async () => {
    const row = {
      full_name: form.full_name.trim().replace(/\s+/g, ' '),
      birth_year: Number(form.birth_year), gender: form.gender,
      weight: form.weight === '' ? null : Number(String(form.weight).replace(',', '.')),
      city: form.city || '',
    }
    if (!row.full_name) throw new Error('Аты-жөнін жазыңыз')
    if (!row.birth_year || row.birth_year < 1990 || row.birth_year > 2030) throw new Error('Туған жылы дұрыс емес')
    if (form.id) await api.update('athletes', form.id, row)
    else {
      const dup = data.athletes.find((a) => a.full_name.toLowerCase() === row.full_name.toLowerCase() && a.birth_year === row.birth_year)
      if (dup && !await ask('Мұндай бала базада бар. Бәрібір қосамыз ба?')) return
      await api.insert('athletes', { ...row, coach_id: me.id })
    }
    setForm(null)
  }, 'Сақталды')
  const del = async () => (await ask(`${form.full_name} базадан өшірілсін бе? Оның барлық тіркеулері де өшеді.`)) &&
    run(async () => { await api.remove('athletes', form.id); setForm(null) }, 'Өшірілді')

  return (
    <div>
      <div className="page-head">
        <h2>{all ? 'Барлық балалар' : 'Менің балаларым'}</h2>
        <button className="btn gold sm" onClick={() => setForm({ ...blank })}>+ Бала қосу</button>
      </div>
      <div className="toolbar">
        <input className="search" placeholder="Іздеу..." value={q} onChange={(e) => setQ(e.target.value)} />
        {isAdmin && <label className="switch"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Барлығы</label>}
      </div>
      <div className="muted small mb">{list.length} бала</div>
      {!list.length && <Empty>Әзірге бала жоқ. «+ Бала қосу» басыңыз — бір рет енгізсеңіз, барлық жарысқа жарайды.</Empty>}
      {list.map((a) => {
        const c = suggestCategory(cats, a.birth_year)
        return (
          <div key={a.id} className="card ath-row">
            <div className="ath-main">
              <Avatar name={a.full_name} />
              <div className="ath-text">
                <button className="name-btn" onClick={() => ctx.openHistory(a.id)}>{a.full_name}</button>
                <div className="muted small">
                  {a.birth_year} ж.т. · {genderLabel(a.gender)} · {a.weight || '?'} кг
                  {all && <> · {profileById[a.coach_id]?.full_name}</>}
                </div>
                <div className="reg-tag light">{c ? catLabel(c) : 'санат жоқ'}</div>
              </div>
              <button className="btn ghost sm" onClick={() => setForm({ ...a, weight: a.weight ?? '' })}>✎</button>
            </div>
          </div>
        )
      })}
      {form && (
        <Modal title={form.id ? 'Баланы өзгерту' : 'Жаңа бала'} onClose={() => setForm(null)}>
          <div className="form">
            <label>Аты-жөні<input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Тегі Аты" /></label>
            <div className="row">
              <label>Туған жылы<input inputMode="numeric" value={form.birth_year} onChange={(e) => setForm({ ...form, birth_year: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="2013" /></label>
              <label>Салмағы (кг)<input inputMode="decimal" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} placeholder="33" /></label>
            </div>
            <div className="row">
              {['M', 'F'].map((g) => (
                <button key={g} className={'chip grow' + (form.gender === g ? ' active' : '')} onClick={() => setForm({ ...form, gender: g })}>{genderLabel(g)}</button>
              ))}
            </div>
            <label>Қаласы (міндетті емес)<input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
            {form.birth_year?.length === 4 && (
              <div className="muted small">Санаты: <b>{catLabel(suggestCategory(cats, form.birth_year))}</b></div>
            )}
            <button className="btn gold" onClick={save}>Сақтау</button>
            {form.id && <button className="btn danger" onClick={del}>Өшіру</button>}
          </div>
        </Modal>
      )}
    </div>
  )
}
