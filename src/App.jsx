import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { api, DEMO } from './lib/db.js'
import { DEFAULT_CATEGORIES } from './lib/categories.js'
import { Logo, Icons } from './ui.jsx'
import Login from './pages/Login.jsx'
import Competitions from './pages/Competitions.jsx'
import Athletes from './pages/Athletes.jsx'
import Rating from './pages/Rating.jsx'
import Profile from './pages/Profile.jsx'
import AthleteHistory from './pages/AthleteHistory.jsx'

export default function App() {
  const [me, setMe] = useState(undefined)
  const [data, setData] = useState(null)
  const [tab, setTab] = useState('comps')
  const [historyOf, setHistoryOf] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => { api.me().then(setMe).catch(() => setMe(null)) }, [])

  const reload = useCallback(async () => {
    try { setData(await api.loadAll()) } catch (e) { setToast(e.message) }
  }, [])
  useEffect(() => { if (me?.approved) reload() }, [me, reload])
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 3500); return () => clearTimeout(t) } }, [toast])

  // Әрекетті орындап, деректерді жаңарту
  const run = useCallback(async (fn, okMsg) => {
    try { await fn(); await reload(); if (okMsg) setToast(okMsg) } catch (e) { setToast('Қате: ' + e.message) }
  }, [reload])

  const ctx = useMemo(() => {
    if (!data || !me) return null
    const idx = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]))
    return {
      me, data, run, reload, setToast,
      isAdmin: me.role === 'admin',
      cats: data.settings?.categories?.length ? data.settings.categories : DEFAULT_CATEGORIES,
      athleteById: idx(data.athletes),
      profileById: idx(data.profiles),
      regById: idx(data.registrations),
      openHistory: setHistoryOf,
    }
  }, [data, me, run, reload])

  if (me === undefined) return <Splash />
  if (!me) return <Login onLogin={setMe} />
  if (!me.approved) return <Pending me={me} onLogout={async () => { await api.signOut(); setMe(null) }} />
  if (!ctx) return <Splash />

  const logout = async () => { await api.signOut(); setMe(null); setData(null); setTab('comps') }

  return (
    <div className="app">
      <header className="topbar">
        <Logo size={38} />
        <div className="topbar-title">
          <b>HWARANG CUP</b>
          <span>{me.full_name}{ctx.isAdmin ? ' · главный тренер' : ' · тренер'}</span>
        </div>
      </header>
      {DEMO && <div className="demo-banner">Демо-режим: деректер тек осы браузерде сақталады</div>}
      <main className="content">
        {tab === 'comps' && <Competitions ctx={ctx} />}
        {tab === 'athletes' && <Athletes ctx={ctx} />}
        {tab === 'rating' && <Rating ctx={ctx} />}
        {tab === 'profile' && <Profile ctx={ctx} onLogout={logout} />}
      </main>
      <nav className="bottomnav">
        {[
          ['comps', 'Жарыстар', Icons.trophy],
          ['athletes', 'Балаларым', Icons.users],
          ['rating', 'Рейтинг', Icons.star],
          ['profile', 'Профиль', Icons.user],
        ].map(([k, label, Ic]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>
            <Ic /> <span>{label}</span>
          </button>
        ))}
      </nav>
      {historyOf && <AthleteHistory ctx={ctx} athleteId={historyOf} onClose={() => setHistoryOf(null)} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

const Splash = () => (
  <div className="center-screen"><Logo size={120} /><div className="spinner" /></div>
)

const Pending = ({ me, onLogout }) => (
  <div className="center-screen">
    <Logo size={110} />
    <h2>Сәлем, {me.full_name}!</h2>
    <p className="muted center">Тіркелуіңіз қабылданды. Главный тренер растағаннан кейін кіре аласыз.</p>
    <button className="btn ghost" onClick={() => location.reload()}>Тексеру</button>
    <button className="btn link" onClick={onLogout}>Шығу</button>
  </div>
)
