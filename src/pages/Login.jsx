import React, { useState } from 'react'
import { api, DEMO, validLogin } from '../lib/db.js'
import { Logo, Tabs } from '../ui.jsx'

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('in')
  const [f, setF] = useState({ login: '', password: '', full_name: '', phone: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault(); setErr('')
    if (!validLogin(f.login)) return setErr('Логин: латын әріптері мен сандар, кемінде 3 таңба')
    if (mode === 'up') {
      if (!f.full_name.trim()) return setErr('Аты-жөніңізді жазыңыз')
      if (f.password.length < 6 && !DEMO) return setErr('Құпиясөз кемінде 6 таңба')
    }
    setBusy(true)
    try {
      const me = mode === 'in' ? await api.signIn(f.login, f.password) : await api.signUp(f)
      onLogin(me)
    } catch (e2) { setErr(e2.message) } finally { setBusy(false) }
  }

  return (
    <div className="login">
      <div className="login-hero">
        <Logo size={150} />
        <h1>HWARANG CUP</h1>
        <p>Тренерлерге арналған жарыс жүйесі</p>
      </div>
      <form className="card login-card" onSubmit={submit}>
        <Tabs value={mode} onChange={(m) => { setMode(m); setErr('') }} items={[{ value: 'in', label: 'Кіру' }, { value: 'up', label: 'Тіркелу' }]} />
        {mode === 'up' && (
          <>
            <label>Аты-жөні<input value={f.full_name} onChange={set('full_name')} placeholder="Мысалы: Кошкарбай Ернар" /></label>
            <label>Телефон<input value={f.phone} onChange={set('phone')} placeholder="+7 7__ ___ __ __" inputMode="tel" /></label>
          </>
        )}
        <label>Логин<input value={f.login} onChange={set('login')} placeholder="ernar" autoCapitalize="none" autoCorrect="off" /></label>
        <label>Құпиясөз<input type="password" value={f.password} onChange={set('password')} /></label>
        {err && <div className="error">{err}</div>}
        <button className="btn gold" disabled={busy}>{busy ? '...' : mode === 'in' ? 'Кіру' : 'Тіркелу'}</button>
        {mode === 'up' && <p className="muted small">Тіркелгеннен кейін главный тренер растауы керек.</p>}
        {DEMO && mode === 'in' && (
          <div className="demo-hint">
            <b>Демо логиндер:</b><br />
            главный тренер — <code>admin</code> / <code>1234</code><br />
            тренер — <code>aibek</code> / <code>1234</code>
          </div>
        )}
      </form>
    </div>
  )
}
