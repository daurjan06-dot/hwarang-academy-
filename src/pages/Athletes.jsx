import React, { useState } from 'react'
import { api } from '../lib/db.js'
import { suggestCategory, catLabel, genderLabel, BELTS } from '../lib/categories.js'
import { Avatar, Empty, Modal, ask, FilePick, photo3x4 } from '../ui.jsx'

const blank = { full_name: '', birth_year: '', gender: 'M', weight: '', city: '', belt: '', photo: null }

export default function Athletes({ ctx }) {
  const { data, me, isAdmin, cats, profileById, run } = ctx
  const [all, setAll] = useState(false)
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null)
  const [bulk, setBulk] = useState(false)

  const list = data.athletes
    .filter((a) => (all && isAdmin) || a.coach_id === me.id)
    .filter((a) => a.full_name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.full_name.localeCompare(b.full_name))
  const missing = list.filter((a) => !a.birth_year || !a.weight).length

  const save = () => run(async () => {
    const row = {
      full_name: form.full_name.trim().replace(/\s+/g, ' '),
      birth_year: form.birth_year ? Number(form.birth_year) : null, gender: form.gender,
      weight: form.weight === '' || form.weight == null ? null : Number(String(form.weight).replace(',', '.')),
      city: form.city || '', belt: form.belt || '', photo: form.photo || null,
      coach_id: form.coach_id || me.id,
    }
    if (!row.full_name) throw new Error('Аты-жөнін жазыңыз')
    if (row.birth_year && (row.birth_year < 1990 || row.birth_year > 2030)) throw new Error('Туған жылы дұрыс емес')
    if (form.id) await api.update('athletes', form.id, row)
    else {
      const dup = data.athletes.find((a) => a.full_name.toLowerCase() === row.full_name.toLowerCase())
      if (dup && !(await ask('Мұндай аты-жөнді бала базада бар. Бәрібір қосамыз ба?'))) return
      await api.insert('athletes', row)
    }
    setForm(null)
  }, 'Сақталды')
  const del = async () => (await ask(`${form.full_name} базадан өшірілсін бе? Оның барлық тіркеулері де өшеді.`)) &&
    run(async () => { await api.remove('athletes', form.id); setForm(null) }, 'Өшірілді')
  const setPhoto = async (file) => {
    try { setForm({ ...form, photo: await photo3x4(file) }) } catch (e) { ctx.setToast(e.message) }
  }
  const coaches = data.profiles.filter((p) => p.approved).sort((a, b) => a.full_name.localeCompare(b.full_name))

  return (
    <div>
      <div className="page-head">
        <h2>{all ? 'Барлық балалар' : 'Менің балаларым'}</h2>
        <div className="row">
          <button className="btn ghost sm" onClick={() => setBulk(true)}>☰ Тізіммен</button>
          <button className="btn gold sm" onClick={() => setForm({ ...blank })}>+ Бала</button>
        </div>
      </div>
      <div className="toolbar">
        <input className="search" placeholder="Іздеу..." value={q} onChange={(e) => setQ(e.target.value)} />
        {isAdmin && <label className="switch"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Барлығы</label>}
      </div>
      <div className="muted small mb">{list.length} бала{missing > 0 && <span className="warn"> · {missing} баланың жылы/салмағы толтырылмаған</span>}</div>
      {!list.length && <Empty>Әзірге бала жоқ. «+ Бала» немесе «☰ Тізіммен» басыңыз — бір рет енгізсеңіз, барлық жарысқа жарайды.</Empty>}
      {list.map((a) => {
        const c = suggestCategory(cats, a.birth_year)
        return (
          <div key={a.id} className="card ath-row">
            <div className="ath-main">
              <Avatar name={a.full_name} photo={a.photo} />
              <div className="ath-text">
                <button className="name-btn" onClick={() => ctx.openHistory(a.id)}>{a.full_name}</button>
                <div className="muted small">
                  {a.birth_year ? `${a.birth_year} ж.т.` : <span className="warn">жылы ?</span>} · {genderLabel(a.gender)} · {a.weight ? `${a.weight} кг` : <span className="warn">салмағы ?</span>}
                  {a.belt && <> · {a.belt}</>}
                  {all && <> · {profileById[a.coach_id]?.full_name}</>}
                </div>
                <div className="reg-tag light">{c ? catLabel(c) : 'санат жоқ'}</div>
              </div>
              <button className="btn ghost sm" onClick={() => setForm({ ...a, weight: a.weight ?? '', birth_year: a.birth_year ? String(a.birth_year) : '' })}>✎</button>
            </div>
          </div>
        )
      })}

      {form && (
        <Modal title={form.id ? 'Баланы өзгерту' : 'Жаңа бала'} onClose={() => setForm(null)}>
          <div className="form">
            <div className="photo-edit">
              <Avatar name={form.full_name} photo={form.photo} big />
              <div className="form">
                <FilePick accept="image/*" onFile={setPhoto}>📷 Фото (3×4)</FilePick>
                {form.photo && <button className="btn link danger-text" onClick={() => setForm({ ...form, photo: null })}>Фотоны алу</button>}
              </div>
            </div>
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
            <label>Белбеуі (гып)
              <select value={form.belt || ''} onChange={(e) => setForm({ ...form, belt: e.target.value })}>
                <option value="">— таңдаңыз —</option>
                {BELTS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>
            {isAdmin && (
              <label>Тренері
                <select value={form.coach_id || me.id} onChange={(e) => setForm({ ...form, coach_id: e.target.value })}>
                  {coaches.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
                </select>
              </label>
            )}
            <label>Қаласы (міндетті емес)<input value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
            {form.birth_year?.length === 4 && (
              <div className="muted small">Санаты: <b>{catLabel(suggestCategory(cats, form.birth_year))}</b></div>
            )}
            <button className="btn gold" onClick={save}>Сақтау</button>
            {form.id && <button className="btn danger" onClick={del}>Өшіру</button>}
          </div>
        </Modal>
      )}
      {bulk && <BulkAdd ctx={ctx} coaches={coaches} onClose={() => setBulk(false)} />}
    </div>
  )
}

// Бір жолға бір бала: «Аты-жөні, туған жылы, салмағы, қ» (жылы, салмағы, жынысы — міндетті емес)
function parseLines(text) {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
    const parts = line.split(/[,;\t]/).map((x) => x.trim()).filter(Boolean)
    let name = parts.shift() || ''
    let birth_year = null, weight = null, gender = 'M'
    // «Аты-жөні 2013 33» — бос орынмен жазылса да түсінеміз
    const m = name.match(/^(.*?)\s+(\d{4})(?:\s+(\d+(?:[.,]\d+)?))?(?:\s+(қ|ұ|к|у|f|m))?$/i)
    if (m) { name = m[1]; birth_year = Number(m[2]); if (m[3]) weight = Number(m[3].replace(',', '.')); if (m[4]) parts.push(m[4]) }
    for (const p of parts) {
      if (/^\d{4}$/.test(p)) birth_year = Number(p)
      else if (/^\d+([.,]\d+)?$/.test(p)) weight = Number(p.replace(',', '.'))
      else if (/^(қ|к|қыз|f)$/i.test(p)) gender = 'F'
      else if (/^(ұ|у|ұл|m)$/i.test(p)) gender = 'M'
    }
    return { full_name: name.replace(/\s+/g, ' '), birth_year, weight, gender }
  }).filter((r) => r.full_name)
}

function BulkAdd({ ctx, coaches, onClose }) {
  const { me, isAdmin, data, run } = ctx
  const [text, setText] = useState('')
  const [coach, setCoach] = useState(me.id)
  const rows = parseLines(text)
  const existing = new Set(data.athletes.map((a) => a.full_name.toLowerCase()))
  const fresh = rows.filter((r) => !existing.has(r.full_name.toLowerCase()))

  const save = () => run(async () => {
    if (!fresh.length) throw new Error('Жаңа бала жоқ')
    await api.insertMany('athletes', fresh.map((r) => ({ ...r, coach_id: coach, city: '', belt: '' })))
    onClose()
  }, `${fresh.length} бала қосылды`)

  return (
    <Modal title="Тізіммен қосу" onClose={onClose}>
      <div className="form">
        <p className="muted small">Бір жолға бір бала. Жылы, салмағы, жынысы (ұ/қ) — міндетті емес, кейін толтыруға болады. Excel-ден бағанды көшіріп қоюға да болады.</p>
        <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)}
          placeholder={'Мухатаева Линара, 2016, 29.5, қ\nҚұралбай Нұрхат, 2013, 32\nАльхан Ерболат'} />
        {isAdmin && (
          <label>Тренері
            <select value={coach} onChange={(e) => setCoach(e.target.value)}>
              {coaches.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
            </select>
          </label>
        )}
        {rows.length > 0 && (
          <div className="bulk-preview">
            {rows.map((r, i) => {
              const dup = existing.has(r.full_name.toLowerCase())
              return (
                <div key={i} className={'list-row' + (dup ? ' dup' : '')}>
                  <span>{r.full_name}</span>
                  <span className="muted small">{dup ? 'базада бар' : `${r.birth_year || '—'} · ${r.weight ? r.weight + ' кг' : '—'} · ${genderLabel(r.gender)}`}</span>
                </div>
              )
            })}
          </div>
        )}
        <button className="btn gold" onClick={save} disabled={!fresh.length}>{fresh.length} баланы қосу</button>
      </div>
    </Modal>
  )
}
