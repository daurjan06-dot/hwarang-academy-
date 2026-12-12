// Демо-режим: барлық деректер осы браузердің localStorage-інде сақталады.
import { DEFAULT_CATEGORIES, suggestCategory, suggestWeight } from './categories.js'
import { generateBrackets, bracketMatches } from './brackets.js'

const KEY = 'hwarang_cup_demo_v1'
const SESSION = KEY + '_session'
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36))

let memory = {}
const storage = {
  get(k) { try { return localStorage.getItem(k) } catch { return memory[k] ?? null } },
  set(k, v) { try { localStorage.setItem(k, v) } catch { memory[k] = v } },
  del(k) { try { localStorage.removeItem(k) } catch { delete memory[k] } },
}

function seed() {
  const admin = { id: uid(), login: 'admin', password: '1234', full_name: 'Нұрлан Ахметов', phone: '', role: 'admin', approved: true }
  const c1 = { id: uid(), login: 'aibek', password: '1234', full_name: 'Айбек Серікұлы', phone: '', role: 'coach', approved: true }
  const c2 = { id: uid(), login: 'dana', password: '1234', full_name: 'Дана Мұратқызы', phone: '', role: 'coach', approved: true }
  const c3 = { id: uid(), login: 'erlan', password: '1234', full_name: 'Ерлан Қасымов', phone: '', role: 'coach', approved: false }
  const coaches = [admin, c1, c2]
  const names = [
    ['Әлихан Нұрланұлы', 2017, 'M', 31], ['Шакен Руслан', 2017, 'M', 43], ['Оразалиев Арсен', 2018, 'M', 40],
    ['Марат Дінмұхаммед', 2018, 'M', 44], ['Ерасыл Бекзатұлы', 2017, 'M', 39], ['Нұрислам Асқарұлы', 2018, 'M', 31],
    ['Айару Ержанқызы', 2017, 'F', 27], ['Томирис Даниярқызы', 2018, 'F', 28], ['Інжу Болатқызы', 2017, 'F', 26],
    ['Бекарыс Талғатұлы', 2013, 'M', 32], ['Санжар Мейрамұлы', 2012, 'M', 33], ['Ислам Ғалымжанұлы', 2014, 'M', 31.5],
    ['Ақниет Серікқызы', 2013, 'F', 35], ['Алдияр Қайратұлы', 2010, 'M', 44], ['Мирас Әділетұлы', 2011, 'M', 45],
    ['Рамазан Жандосұлы', 2009, 'M', 43], ['Арнұр Бауыржанұлы', 2015, 'M', 25], ['Дамир Ерболұлы', 2016, 'M', 24],
    ['Зере Нұрболқызы', 2019, 'F', 18], ['Әмір Асанұлы', 2020, 'M', 17.5], ['Нұрасыл Ғаниұлы', 2019, 'M', 18],
    ['Жәнібек Арманұлы', 2017, 'M', 44.5], ['Ансар Ерланұлы', 2018, 'M', 42], ['Темірлан Маратұлы', 2013, 'M', 34.5],
    ['Абылай Нұржанұлы', 2012, 'M', 34], ['Ильяс Тимурұлы', 2014, 'M', 33], ['Батыр Аянұлы', 2013, 'M', 32.5],
    ['Нұрбол Сейітұлы', 2012, 'M', 36.5], ['Әділ Ринатұлы', 2013, 'M', 37], ['Елнұр Жасұланұлы', 2014, 'M', 35.5],
    ['Аружан Талғатқызы', 2012, 'F', 36], ['Мадина Асқарқызы', 2014, 'F', 34.5], ['Айым Ерікқызы', 2013, 'F', 33.5],
  ]
  const athletes = names.map(([full_name, birth_year, gender, weight], i) => ({
    id: uid(), coach_id: coaches[i % 3].id, full_name, birth_year, gender, weight, city: '', created_at: new Date().toISOString(),
  }))
  const past = { id: uid(), name: 'HWARANG CUP — Наурыз', date: '2026-03-21', status: 'finished', bracket_size: 4 }
  const summer = { id: uid(), name: 'HWARANG CUP — Жазғы кубок', date: '2026-06-14', status: 'finished', bracket_size: 4 }
  const next = { id: uid(), name: 'HWARANG CUP — Тәуелсіздік күні', date: '2026-12-16', status: 'registration', bracket_size: 4 }
  const registrations = []
  const brackets = []
  const coachOf = (r) => athletes.find((a) => a.id === r.athlete_id).coach_id
  for (const comp of [past, summer, next]) {
    const regs = athletes
      .filter((a, i) => comp !== next || i % 4 !== 0)
      .map((a) => {
        const cat = suggestCategory(DEFAULT_CATEGORIES, a.birth_year)
        return { id: uid(), competition_id: comp.id, athlete_id: a.id, category_id: cat.id, weight_class: suggestWeight(cat, a.weight), gender: a.gender, weight: a.weight, paid: comp !== next || Math.random() > 0.4 }
      })
    registrations.push(...regs)
    if (comp === next) continue
    for (const b of generateBrackets(regs, coachOf, 4, DEFAULT_CATEGORIES)) {
      const br = { ...b, id: uid(), competition_id: comp.id }
      for (const k of ['semi1', 'semi2', 'final']) {
        const m = bracketMatches(br).find((x) => x.key === k)
        if (m && m.a && m.b) br.winners = { ...br.winners, [k]: Math.random() > 0.5 ? m.a : m.b }
      }
      brackets.push(br)
    }
  }
  return {
    profiles: [admin, c1, c2, c3],
    athletes, competitions: [past, summer, next], registrations, brackets,
    settings: { categories: DEFAULT_CATEGORIES },
  }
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
      return wait({ ...s, profiles: s.profiles.map(strip) })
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
    resetDemo() { storage.del(KEY); storage.del(SESSION) },
  }
}
