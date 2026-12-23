// Демо-режим: барлық деректер осы браузердің localStorage-інде сақталады.
import { DEFAULT_CATEGORIES, BELTS, suggestCategory, suggestWeight } from './categories.js'
import { generateBrackets, bracketMatches } from './brackets.js'

const KEY = 'hwarang_cup_demo_v4'
const SESSION = KEY + '_session'
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36))

let memory = {}
const storage = {
  get(k) { try { return localStorage.getItem(k) } catch { return memory[k] ?? null } },
  set(k, v) { try { localStorage.setItem(k, v) } catch { memory[k] = v } },
  del(k) { try { localStorage.removeItem(k) } catch { delete memory[k] } },
}

// Демо деректер: тренерлер мен балалар — нақты, туған жылы мен салмағы — мысал
const COACHES = [
  ['omar', 'Омар Даулетбай', 'admin'],
  ['imamaddin', 'Имамаддин Даулетбай', 'admin'],
  ['tajaddin', 'Тажаддин Даулетбай', 'coach'],
  ['dauirzhan', 'Абдусейт Дәуіржан', 'coach'],
  ['askar', 'Адилханов Асқар', 'coach'],
  ['erzhan', 'Жамқаралы Ержан', 'coach'],
]
const KIDS = [
  // [тренер индексі, аты-жөні, жынысы, туған жылы, салмағы]
  [0, 'Мухатаева Линара', 'F', 2016, 29.5], [0, 'Құралбай Нұрхат', 'M', 2013, 32], [0, 'Альхан Ерболат', 'M', 2017, 31],
  [0, 'Еркинова Мариям', 'F', 2013, 36], [0, 'Манас Минура', 'F', 2015, 29],
  [1, 'Нұрлан Ыбрахым', 'M', 2012, 33], [1, 'Құрал Бекнұр', 'M', 2014, 36.5], [1, 'Еркінбай Рауан', 'M', 2017, 30.5],
  [1, 'Ораз Амина', 'F', 2016, 28], [1, 'Балтабай Арайлым', 'F', 2013, 35.5],
  [2, 'Әділбек Еділбек', 'M', 2012, 31.5], [2, 'Нұрманов Сырым', 'M', 2010, 48], [2, 'Омар Бейбарыс', 'M', 2019, 21.5],
  [2, 'Омар София', 'F', 2015, 29.8], [2, 'Бейімбетұлы Бауыржан', 'M', 2013, 37],
  [3, 'Зулфихар Иманбек', 'M', 2013, 32.8], [3, 'Каримжан Илияс', 'M', 2018, 31.5], [3, 'Алдаберген Айдын', 'M', 2011, 47.5],
  [3, 'Аязбек Аделина', 'F', 2014, 34], [3, 'Бақытжан Ақбаян', 'F', 2017, 26],
  [4, 'Есенгелді Талғат', 'M', 2010, 49], [4, 'Азаматов Еламан', 'M', 2012, 35.2], [4, 'Темірхан Сүндетбек', 'M', 2020, 21],
  [4, 'Байжанов Мирас', 'M', 2009, 55], [4, 'Нұрлан Айару', 'F', 2017, 25.5],
  [5, 'Жүсіп Адина', 'F', 2014, 34.5], [5, 'Нұрлан Хантөре', 'M', 2013, 32], [5, 'Қалабай Ади-Хан', 'M', 2016, 34],
  [5, 'Мамен Алимуса', 'M', 2015, 33.5], [5, 'Дәнебек Абзал', 'M', 2011, 54],
]

function seed() {
  const profiles = COACHES.map(([login, full_name, role]) => ({ id: uid(), login, password: '1234', full_name, phone: '', role, approved: true }))
  const athletes = KIDS.map(([ci, full_name, gender, birth_year, weight], i) => ({
    id: uid(), coach_id: profiles[ci].id, full_name, birth_year, gender, weight, city: '',
    belt: BELTS[(i * 7) % 10], photo: null, created_at: new Date().toISOString(),
  }))
  const comps = [
    { id: uid(), name: 'HWARANG CUP — Наурыз', date: '2026-03-21', status: 'finished', bracket_size: 4 },
    { id: uid(), name: 'HWARANG CUP — Жазғы кубок', date: '2026-06-14', status: 'finished', bracket_size: 4 },
    { id: uid(), name: 'HWARANG CUP — Тәуелсіздік күні', date: '2026-12-16', status: 'finished', bracket_size: 4 },
    { id: uid(), name: 'HWARANG CUP — Наурыз 2027', date: '2027-03-21', status: 'registration', bracket_size: 4 },
  ]
  const next = comps[3]
  const registrations = []
  const brackets = []
  const coachOf = (r) => athletes.find((a) => a.id === r.athlete_id).coach_id
  comps.forEach((comp, ci) => {
    const regs = athletes
      .filter((a, i) => comp !== next || i % 3 !== 0)
      .map((a, i) => {
        const cat = suggestCategory(DEFAULT_CATEGORIES, a.birth_year)
        return { id: uid(), competition_id: comp.id, athlete_id: a.id, category_id: cat.id, weight_class: suggestWeight(cat, a.weight), gender: a.gender, weight: a.weight, paid: comp !== next || i % 4 !== 1 }
      })
    registrations.push(...regs)
    if (comp === next) return
    generateBrackets(regs, coachOf, 4, DEFAULT_CATEGORIES).forEach((b, bi) => {
      const br = { ...b, id: uid(), competition_id: comp.id, withdrawn: {} }
      if (ci === 2 && b.seeds.length === 4 && !brackets.some((x) => x.competition_id === comp.id && Object.keys(x.withdrawn).length)) {
        br.withdrawn = { [b.seeds[1]]: 'Травма' } // мысал: жарыс кезінде жарақат алған
      }
      for (const k of ['semi1', 'semi2', 'final']) {
        const m = bracketMatches(br).find((x) => x.key === k)
        if (m && m.a && m.b && !m.walkover) br.winners = { ...br.winners, [k]: (bi + k.length) % 2 ? m.a : m.b }
      }
      brackets.push(br)
    })
  })
  return { profiles, athletes, competitions: comps, registrations, brackets, receipts: {}, settings: { categories: DEFAULT_CATEGORIES } }
}

export function createLocalApi() {
  const load = () => {
    let s = null
    try { s = JSON.parse(storage.get(KEY)) } catch {}
    if (!s) { s = seed(); storage.set(KEY, JSON.stringify(s)) }
    return s
  }
  const save = (s) => storage.set(KEY, JSON.stringify(s))
  const strip = (p) => { if (!p) return p; const { password, ...rest } = p; return rest }
  const wait = (v) => new Promise((r) => setTimeout(() => r(v), 60))

  return {
    async me() {
      const id = storage.get(SESSION)
      return wait(strip(load().profiles.find((p) => p.id === id)) || null)
    },
    async signIn(login, password) {
      const p = load().profiles.find((x) => x.login === login.trim().toLowerCase() && x.password === password)
      if (!p) throw new Error('Логин немесе құпиясөз қате')
      storage.set(SESSION, p.id)
      return strip(p)
    },
    async signUp({ login, password, full_name, phone }) {
      const s = load()
      const l = login.trim().toLowerCase()
      if (s.profiles.some((p) => p.login === l)) throw new Error('Бұл логин бос емес')
      const p = { id: uid(), login: l, password, full_name, phone, role: 'coach', approved: false }
      s.profiles.push(p); save(s)
      storage.set(SESSION, p.id)
      return strip(p)
    },
    async signOut() { storage.del(SESSION) },
    async loadAll() {
      const s = load()
      const { receipts = {}, ...rest } = s
      return wait({ ...rest, profiles: s.profiles.map(strip), receiptIds: Object.keys(receipts) })
    },
    async insert(table, row) {
      const s = load()
      const r = { id: uid(), created_at: new Date().toISOString(), ...row }
      s[table].push(r); save(s); return r
    },
    async update(table, id, patch) {
      const s = load()
      const i = s[table].findIndex((r) => r.id === id)
      s[table][i] = { ...s[table][i], ...patch }; save(s); return strip(s[table][i])
    },
    async remove(table, id) {
      const s = load()
      s[table] = s[table].filter((r) => r.id !== id)
      if (table === 'athletes') s.registrations = s.registrations.filter((r) => r.athlete_id !== id)
      if (table === 'competitions') {
        s.registrations = s.registrations.filter((r) => r.competition_id !== id)
        s.brackets = s.brackets.filter((r) => r.competition_id !== id)
      }
      save(s)
    },
    async replaceBrackets(competitionId, rows) {
      const s = load()
      s.brackets = s.brackets.filter((b) => b.competition_id !== competitionId)
        .concat(rows.map((r) => ({ id: uid(), ...r, competition_id: competitionId })))
      save(s)
    },
    async saveSetting(k, value) { const s = load(); s.settings[k] = value; save(s) },
    async insertMany(table, rows) {
      const s = load()
      const out = rows.map((row) => ({ id: uid(), created_at: new Date().toISOString(), ...row }))
      s[table].push(...out); save(s); return out
    },
    async getReceipt(regId) { return (load().receipts || {})[regId] || null },
    async saveReceipt(regId, data, mime) {
      const s = load(); s.receipts ||= {}
      s.receipts[regId] = { registration_id: regId, data, mime, uploaded_at: new Date().toISOString() }
      try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { throw new Error('Демода орын жетпеді — кішірек файл таңдаңыз') }
    },
    async removeReceipt(regId) { const s = load(); delete (s.receipts || {})[regId]; save(s) },
    async allReceipts() { return Object.values(load().receipts || {}) },
    async adminSetPassword(uid, password) {
      const s = load(); const p = s.profiles.find((x) => x.id === uid)
      if (!p) throw new Error('Тренер табылмады'); p.password = password; save(s)
    },
    async changePassword(password) {
      const s = load(); const p = s.profiles.find((x) => x.id === storage.get(SESSION))
      if (p) { p.password = password; save(s) }
    },
    resetDemo() { storage.del(KEY); storage.del(SESSION) },
  }
}
