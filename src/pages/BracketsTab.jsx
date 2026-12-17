import React, { useMemo, useState } from 'react'
import { api } from '../lib/db.js'
import { catLabel, wcLabel, genderLabel, WITHDRAW_REASONS } from '../lib/categories.js'
import { BracketsPrint } from './Print.jsx'
import { generateBrackets, bracketMatches, bracketPlaces, setWinner, sortBrackets, groupKey } from '../lib/brackets.js'
import { Chips, Empty, Avatar, Medal, ask } from '../ui.jsx'

export default function BracketsTab({ ctx, comp }) {
  const { data, cats, athleteById, isAdmin, run } = ctx
  const regs = data.registrations.filter((r) => r.competition_id === comp.id)
  const brackets = useMemo(() => sortBrackets(data.brackets.filter((b) => b.competition_id === comp.id), cats), [data.brackets, comp.id, cats])
  const usedCats = cats.filter((c) => brackets.some((b) => b.category_id === c.id))
  const [catId, setCatId] = useState(usedCats[0]?.id)
  const cat = usedCats.find((c) => c.id === catId) || usedCats[0]
  const inCat = brackets.filter((b) => b.category_id === cat?.id)
  const wcs = [...new Set(inCat.map((b) => b.weight_class))]
  const [wc, setWc] = useState(null)
  const curWc = wcs.includes(wc) ? wc : wcs[0]
  const shown = inCat.filter((b) => b.weight_class === curWc)
  const [size, setSize] = useState(comp.bracket_size || 4)
  const [onlyPaid, setOnlyPaid] = useState(false)
  const [print, setPrint] = useState(null)

  const generate = async () => {
    const pool = onlyPaid ? regs.filter((r) => r.paid) : regs
    if (!pool.length) return ctx.setToast('Тіркелген спортшы жоқ')
    const hasResults = brackets.some((b) => Object.keys(b.winners || {}).length)
    if (brackets.length && !await ask(hasResults ? 'Сеткалар қайта құрылады, енгізілген нәтижелер өшеді. Жалғастырамыз ба?' : 'Сеткалар қайта құрылсын ба?')) return
    const coachOf = (r) => athleteById[r.athlete_id]?.coach_id
    run(async () => {
      await api.update('competitions', comp.id, { bracket_size: size })
      await api.replaceBrackets(comp.id, generateBrackets(pool, coachOf, size, cats))
    }, 'Сеткалар дайын')
  }

  const unbracketed = regs.filter((r) => !brackets.some((b) => (b.seeds || []).includes(r.id)))

  return (
    <div>
      {isAdmin && (
        <div className="card admin-card">
          <div className="row wrap">
            <span>Бір сеткада ең көбі:</span>
            {[2, 3, 4].map((n) => (
              <button key={n} className={'chip' + (size === n ? ' active' : '')} onClick={() => setSize(n)}>{n}</button>
            ))}
          </div>
          <label className="switch"><input type="checkbox" checked={onlyPaid} onChange={(e) => setOnlyPaid(e.target.checked)} /> Тек взнос төлегендер</label>
          <button className="btn gold" onClick={generate}>{brackets.length ? '↻ Сеткаларды қайта құру' : '⚡ Сеткаларды құру'}</button>
          {brackets.length > 0 && unbracketed.length > 0 && (
            <div className="warn small">{unbracketed.length} спортшы сеткаға кірмеген (кейін тіркелген немесе санаты өзгерген).</div>
          )}
        </div>
      )}
      {!brackets.length && <Empty>{isAdmin ? 'Тіркеу аяқталған соң «Сеткаларды құру» басыңыз' : 'Сеткалар әлі құрылмаған'}</Empty>}
      {brackets.length > 0 && (
        <>
          <Chips value={cat?.id} onChange={(v) => { setCatId(v); setWc(null) }}
            items={usedCats.map((c) => ({ value: c.id, label: catLabel(c), count: regs.filter((r) => r.category_id === c.id).length }))} />
          <Chips value={curWc} onChange={setWc}
            items={wcs.map((w) => ({ value: w, label: wcLabel(w), count: inCat.filter((b) => b.weight_class === w).reduce((s, b) => s + b.seeds.length, 0) }))} />
          <div className="row mb">
            <button className="btn ghost sm grow" onClick={() => setPrint(inCat)}>🖨 Осы санат (PDF)</button>
            <button className="btn ghost sm grow" onClick={() => setPrint(brackets)}>🖨 Барлық сеткалар</button>
          </div>
          {print && <BracketsPrint ctx={ctx} comp={comp} brackets={print} onClose={() => setPrint(null)} />}
          <div className="section-title">{catLabel(cat)} · {wcLabel(curWc)}</div>
          {shown.map((b) => (
            <BracketCard key={b.id} ctx={ctx} comp={comp} br={b} siblings={brackets.filter((x) => groupKey(x) === groupKey(b))} />
          ))}
        </>
      )}
    </div>
  )
}

function BracketCard({ ctx, comp, br, siblings }) {
  const { regById, athleteById, profileById, isAdmin, run } = ctx
  const canScore = isAdmin && comp.status !== 'registration'
  const places = bracketPlaces(br)
  const matches = bracketMatches(br)
  const [moving, setMoving] = useState(false)

  const pick = (key, regId) => canScore && regId && run(() => api.update('brackets', br.id, { winners: setWinner(br, key, regId) }))

  const move = (regId, targetId) => run(async () => {
    const seeds = br.seeds.filter((s) => s !== regId)
    if (targetId === 'new') {
      await api.insert('brackets', {
        competition_id: br.competition_id, category_id: br.category_id, weight_class: br.weight_class, gender: br.gender,
        number: Math.max(...siblings.map((s) => s.number)) + 1, seeds: [regId], winners: {},
      })
    } else {
      const t = siblings.find((s) => s.id === targetId)
      if (t.seeds.length >= 4) throw new Error('Сеткада 4 спортшы бар')
      await api.update('brackets', t.id, { seeds: [...t.seeds, regId], winners: {} })
    }
    if (seeds.length) await api.update('brackets', br.id, { seeds, winners: {} })
    else await api.remove('brackets', br.id)
  }, 'Ауыстырылды')
  const shuffleUp = (i) => run(() => {
    const s = [...br.seeds]; [s[i], s[i - 1]] = [s[i - 1], s[i]]
    return api.update('brackets', br.id, { seeds: s, winners: {} })
  })

  const wd = br.withdrawn || {}
  const setWithdrawn = (regId, reason) => run(() => {
    const next = { ...wd }
    if (reason) next[regId] = reason; else delete next[regId]
    return api.update('brackets', br.id, { withdrawn: next })
  }, reason ? `Қатыспайды: ${reason}` : 'Қайта қосылды')

  const Fighter = ({ regId, match }) => {
    const r = regById[regId]
    const a = r && athleteById[r.athlete_id]
    if (!a) return (
      <div className="fighter empty-f"><div className="avatar ghost" /><span className="dash">{match?.key === 'final' ? 'жартылай финал жеңімпазы' : '—'}</span></div>
    )
    const won = match && match.winner === regId
    const lost = (match && match.winner && match.winner !== regId) || (!!wd[regId] && !won)
    return (
      <div className={'fighter' + (won ? ' won' : '') + (lost ? ' lost' : '') + (canScore && match ? ' tappable' : '')}
        onClick={() => match && match.a && match.b && pick(match.key, regId)}>
        <Avatar name={a.full_name} photo={a.photo} />
        <div className="f-text">
          <div className="f-name">{a.full_name}</div>
          <div className="muted small">coach: {profileById[a.coach_id]?.full_name}{a.belt && ` · ${a.belt}`}</div>
          {wd[regId] && <span className="wd-tag">Қатыспайды · {wd[regId]}</span>}
        </div>
        <Medal place={places[regId]} />
        {won && <span className="win">{match.walkover ? 'W.O.' : 'Win'}</span>}
      </div>
    )
  }

  const order = Object.entries(places).sort((x, y) => x[1] - y[1])
  return (
    <div className="card bracket">
      <div className="bracket-head">
        <span className="br-num">№ {br.number}</span>
        <span>{genderLabel(br.gender)} · {br.seeds.length} спортшы</span>
        {isAdmin && <button className="btn link sm" onClick={() => setMoving(!moving)}>{moving ? 'Дайын' : '⇄ Өзгерту'}</button>}
      </div>
      {moving ? (
        <div className="move-list">
          {br.seeds.map((id, i) => (
            <div key={id} className="list-row">
              <span>{i + 1}. {athleteById[regById[id]?.athlete_id]?.full_name}</span>
              <div className="row wrap end">
                <select className={wd[id] ? 'wd-select on' : 'wd-select'} value={wd[id] || ''} onChange={(e) => setWithdrawn(id, e.target.value)}>
                  <option value="">Қатысады</option>
                  {WITHDRAW_REASONS.map((x) => <option key={x} value={x}>Қатыспайды: {x}</option>)}
                </select>
                {i > 0 && <button className="btn ghost sm" onClick={() => shuffleUp(i)}>↑</button>}
                <select value="" onChange={(e) => e.target.value && move(id, e.target.value)}>
                  <option value="">Ауыстыру...</option>
                  {siblings.filter((s) => s.id !== br.id).map((s) => <option key={s.id} value={s.id}>Сетка № {s.number} ({s.seeds.length})</option>)}
                  <option value="new">+ Жаңа сетка</option>
                </select>
              </div>
            </div>
          ))}
          <p className="muted small">«Қатыспайды» деп белгіленсе, қарсыласы автоматты түрде өтеді (W.O.). Бірде-бір жекпе-жек ұтпаған бала орын алмайды. Басқа сеткаға ауыстырғанда нәтижелер тазаланады.</p>
        </div>
      ) : (
        <>
          {br.seeds.length === 1 && (
            <>
              <Fighter regId={br.seeds[0]} />
              <div className="muted small center">{wd[br.seeds[0]] ? 'Қатыспайды' : 'Қарсыласы жоқ — 1-орын'}</div>
            </>
          )}
          {matches.map((m) => (
            <div key={m.key} className="match">
              <div className="match-title">{m.title}</div>
              <div className="match-pair">
                <Fighter regId={m.a} match={m.a ? m : { key: m.key }} />
                <div className="vs">VS</div>
                <Fighter regId={m.b} match={m.b ? m : { key: m.key }} />
              </div>
            </div>
          ))}
          {canScore && matches.length > 0 && <p className="muted small center">Жеңген спортшыны басыңыз · қайта басса — алынады</p>}
          {order.length > 0 && (
            <div className="podium">
              {order.map(([id, p]) => (
                <div key={id} className={`pod p${p}`}><Medal place={p} /> {athleteById[regById[id]?.athlete_id]?.full_name}</div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
