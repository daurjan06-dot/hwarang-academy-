import React, { useState } from 'react'
import { api, DEMO } from '../lib/db.js'
import { DEFAULT_CATEGORIES, weightClasses, wcLabel } from '../lib/categories.js'
import { Tabs, ask, Modal } from '../ui.jsx'
import { exportBackupJson, exportBackupExcel } from '../lib/exports.js'

export default function Profile({ ctx, onLogout }) {
  const { me, isAdmin, data } = ctx
  const pending = data.profiles.filter((p) => !p.approved).length
  const [tab, setTab] = useState('me')
  return (
    <div>
      <div className="page-head"><h2>Профиль</h2></div>
      {isAdmin && (
        <Tabs value={tab} onChange={setTab} items={[
          { value: 'me', label: 'Менің деректерім' },
          { value: 'coaches', label: `Тренерлер${pending ? ` (${pending})` : ''}` },
          { value: 'cats', label: 'Санаттар' },
          { value: 'backup', label: 'Бэкап' },
        ]} />
      )}
      {tab === 'me' && <Me ctx={ctx} onLogout={onLogout} />}
      {tab === 'coaches' && isAdmin && <Coaches ctx={ctx} />}
      {tab === 'cats' && isAdmin && <Categories ctx={ctx} />}
      {tab === 'backup' && isAdmin && <Backup ctx={ctx} />}
    </div>
  )
}

function Me({ ctx, onLogout }) {
  const { me, run, data } = ctx
  const [f, setF] = useState({ full_name: me.full_name, phone: me.phone || '' })
  const mine = data.athletes.filter((a) => a.coach_id === me.id).length
  return (
    <div className="card form">
      <div className="muted small">Логин: <b>{me.login}</b> · {me.role === 'admin' ? 'Главный тренер' : 'Тренер'} · {mine} бала</div>
      <label>Аты-жөні<input value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></label>
      <label>Телефон<input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
      <button className="btn gold" onClick={() => run(() => api.update('profiles', me.id, f), 'Сақталды')}>Сақтау</button>
      <PasswordButton ctx={ctx} self />
      <button className="btn ghost" onClick={onLogout}>Шығу</button>
      {DEMO && (
        <button className="btn link" onClick={async () => { if (await ask('Демо деректерді басынан бастау керек пе?')) { api.resetDemo(); location.reload() } }}>
          Демо деректерді қалпына келтіру
        </button>
      )}
    </div>
  )
}

function Coaches({ ctx }) {
  const { data, me, run } = ctx
  const list = [...data.profiles].sort((a, b) => Number(a.approved) - Number(b.approved) || a.full_name.localeCompare(b.full_name))
  return (
    <div>
      {list.map((p) => {
        const kids = data.athletes.filter((a) => a.coach_id === p.id).length
        return (
          <div key={p.id} className={'card coach-row' + (!p.approved ? ' pending' : '')}>
            <div>
              <b>{p.full_name || p.login}</b>
              <div className="muted small">{p.login} · {p.phone || 'тел. жоқ'} · {kids} бала · {p.role === 'admin' ? 'главный тренер' : 'тренер'}</div>
              {!p.approved && <div className="warn small">Растауды күтуде</div>}
            </div>
            {p.id !== me.id && (
              <div className="row wrap end">
                {!p.approved && <button className="btn gold sm" onClick={() => run(() => api.update('profiles', p.id, { approved: true }), 'Расталды')}>Растау</button>}
                {p.approved && <button className="btn ghost sm" onClick={async () => (await ask('Кіруді жабу керек пе?')) && run(() => api.update('profiles', p.id, { approved: false }))}>Бұғаттау</button>}
                <button className="btn ghost sm" onClick={() => run(() => api.update('profiles', p.id, { role: p.role === 'admin' ? 'coach' : 'admin' }))}>
                  {p.role === 'admin' ? 'Админді алу' : 'Админ ету'}
                </button>
                {p.approved && <PasswordButton ctx={ctx} target={p} />}
                {!p.approved && kids === 0 && <button className="btn danger sm" onClick={async () => (await ask('Өшіру керек пе?')) && run(() => api.remove('profiles', p.id))}>✕</button>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function Categories({ ctx }) {
  const { cats, run } = ctx
  const [list, setList] = useState(cats.map((c) => ({ ...c })))
  const set = (i, k, v) => setList(list.map((c, j) => (j === i ? { ...c, [k]: k === 'name' ? v : Number(v) } : c)))
  const add = () => setList([...list, { id: 'cat' + Date.now(), name: 'Жаңа санат', from: 2010, to: 2011, start: 40, step: 2, count: 8 }])
  return (
    <div>
      <p className="muted small">Туған жылдары мен салмақтарды өзгертуге болады. Салмақтар «бастапқы салмақ + қадам» бойынша өзі құрылады.</p>
      {list.map((c, i) => (
        <div key={c.id} className="card form cat-card">
          <label>Атауы<input value={c.name} onChange={(e) => set(i, 'name', e.target.value)} /></label>
          <div className="row">
            <label>Туған жылы (бастап)<input inputMode="numeric" value={c.from} onChange={(e) => set(i, 'from', e.target.value)} /></label>
            <label>(дейін)<input inputMode="numeric" value={c.to} onChange={(e) => set(i, 'to', e.target.value)} /></label>
          </div>
          <div className="row">
            <label>Ең жеңіл (кг)<input inputMode="numeric" value={c.start} onChange={(e) => set(i, 'start', e.target.value)} /></label>
            <label>Қадам (кг)<input inputMode="numeric" value={c.step} onChange={(e) => set(i, 'step', e.target.value)} /></label>
            <label>Саны<input inputMode="numeric" value={c.count} onChange={(e) => set(i, 'count', e.target.value)} /></label>
          </div>
          <div className="wc-preview">{weightClasses(c).map((w) => <span key={w}>{wcLabel(w)}</span>)}</div>
          <button className="btn link danger-text" onClick={async () => (await ask('Санатты өшіру керек пе?')) && setList(list.filter((_, j) => j !== i))}>Санатты өшіру</button>
        </div>
      ))}
      <div className="row wrap">
        <button className="btn ghost" onClick={add}>+ Санат қосу</button>
        <button className="btn ghost" onClick={() => setList(DEFAULT_CATEGORIES.map((c) => ({ ...c })))}>Бастапқы тізім</button>
        <button className="btn gold" onClick={() => run(() => api.saveSetting('categories', list), 'Санаттар сақталды')}>Сақтау</button>
      </div>
    </div>
  )
}

/** Құпиясөзді өзгерту: өзіне немесе (главный тренер) басқа тренерге */
function PasswordButton({ ctx, target, self }) {
  const [open, setOpen] = useState(false)
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [err, setErr] = useState('')
  const save = async () => {
    setErr('')
    if (pw.length < 6) return setErr('Кемінде 6 таңба')
    if (pw !== pw2) return setErr('Екі құпиясөз бірдей емес')
    try {
      if (self) await api.changePassword(pw); else await api.adminSetPassword(target.id, pw)
      ctx.setToast(self ? 'Құпиясөз өзгерді' : `${target.full_name}: жаңа құпиясөз сақталды`)
      setOpen(false); setPw(''); setPw2('')
    } catch (e) { setErr(e.message) }
  }
  return (
    <>
      <button className={self ? 'btn ghost' : 'btn ghost sm'} onClick={() => setOpen(true)}>🔑 {self ? 'Құпиясөзді өзгерту' : 'Құпиясөз'}</button>
      {open && (
        <Modal title={self ? 'Жаңа құпиясөз' : `Жаңа құпиясөз · ${target.full_name}`} onClose={() => setOpen(false)}>
          <div className="form">
            {!self && <p className="muted small">Тренер құпиясөзін ұмытса — жаңасын осында жазыңыз да, оған айтыңыз. Логині: <b>{target.login}</b></p>}
            <label>Жаңа құпиясөз<input type="text" autoCapitalize="none" autoCorrect="off" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
            <label>Қайталаңыз<input type="text" autoCapitalize="none" autoCorrect="off" value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
            {err && <div className="error">{err}</div>}
            <button className="btn gold" onClick={save}>Сақтау</button>
          </div>
        </Modal>
      )}
    </>
  )
}

const LAST_BACKUP = 'hwarang_last_backup'
function Backup({ ctx }) {
  const { data, run } = ctx
  let last = null
  try { last = localStorage.getItem(LAST_BACKUP) } catch {}
  const mark = () => { try { localStorage.setItem(LAST_BACKUP, new Date().toLocaleString('ru-RU')) } catch {} }
  return (
    <div>
      <div className="card form">
        <b>Деректердің сақтық көшірмесі</b>
        <p className="muted small">Әр жарыстан кейін бір рет жүктеп алып, телефонға немесе Google Drive-қа сақтап қойыңыз. Бір нәрсе бүлінсе де, деректер жоғалмайды.</p>
        <div className="stats">
          <div><b>{data.profiles.length}</b><span>тренер</span></div>
          <div><b>{data.athletes.length}</b><span>бала</span></div>
          <div><b>{data.competitions.length}</b><span>жарыс</span></div>
        </div>
        <button className="btn gold" onClick={() => run(async () => { await exportBackupExcel(ctx); mark() }, 'Excel жүктелді')}>📊 Excel (оқуға ыңғайлы)</button>
        <button className="btn ghost" onClick={() => run(async () => { await exportBackupJson(data, api); mark() }, 'Бэкап жүктелді')}>💾 Толық бэкап (JSON, чектерімен)</button>
        <p className="muted small">Соңғы бэкап (осы телефонда): <b>{last || 'әлі жасалмаған'}</b></p>
        <p className="muted small">Excel — тренерлер, балалар, жарыстар, әр жарыстың нәтижесі және жалпы рейтинг. JSON — бәрі толық (чектермен қоса), қажет болса қалпына келтіру үшін.</p>
      </div>
    </div>
  )
}
