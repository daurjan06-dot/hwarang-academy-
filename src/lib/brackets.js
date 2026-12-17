// Сетка логикасы: 2, 3 немесе 4 спортшы.
// 4: жартылай финал (1-2, 3-4) → финал. 3: 1-2 жекпе-жегі, 3-ші бірден финалда. 2: тек финал. 1: қарсыласы жоқ.

export const POINTS = { 1: 3, 2: 2, 3: 1 }

export function splitSizes(n, max) {
  if (n <= 0) return []
  const k = Math.ceil(n / max)
  const base = Math.floor(n / k)
  const extra = n % k
  return Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0))
}

function shuffle(a) {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

// Бірінші айналымда бір тренердің балалары кездеспейтіндей орналастыру
function arrange(regs, coachOf) {
  const a = shuffle(regs)
  const same = (x, y) => x && y && coachOf(x) === coachOf(y)
  if (a.length === 4) {
    const perms = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]]
    let best = perms[0], bestScore = 9
    for (const p of perms) {
      const s = (same(a[p[0]], a[p[1]]) ? 1 : 0) + (same(a[p[2]], a[p[3]]) ? 1 : 0)
      if (s < bestScore) { best = p; bestScore = s }
    }
    return best.map((i) => a[i])
  }
  if (a.length === 3) {
    for (const p of [[0, 1, 2], [0, 2, 1], [1, 2, 0]]) {
      if (!same(a[p[0]], a[p[1]])) return p.map((i) => a[i])
    }
  }
  return a
}

export const groupKey = (r) => `${r.category_id}|${r.weight_class}|${r.gender}`

/** regs: тіркелгендер, coachOf(reg) → coach id. Қайтарады: brackets жолдары (id жоқ) */
export function generateBrackets(regs, coachOf, maxSize = 4, cats = []) {
  const groups = {}
  for (const r of regs) (groups[groupKey(r)] ||= []).push(r)
  const out = []
  for (const list of Object.values(groups)) {
    // тренер бойынша сұрыптап, сеткаларға кезекпен таратамыз
    const sorted = shuffle(list).sort((x, y) => String(coachOf(x)).localeCompare(String(coachOf(y))))
    const sizes = splitSizes(sorted.length, maxSize)
    const buckets = sizes.map(() => [])
    sorted.forEach((r, i) => buckets[i % buckets.length].push(r)) // тепе-тең: 5 → 3+2
    buckets.forEach((b, i) => {
      const first = b[0]
      out.push({
        category_id: first.category_id,
        weight_class: first.weight_class,
        gender: first.gender,
        number: i + 1,
        seeds: arrange(b, coachOf).map((r) => r.id),
        winners: {},
      })
    })
  }
  return sortBrackets(out, cats)
}

export function sortBrackets(list, cats = []) {
  const ci = (id) => { const i = cats.findIndex((c) => c.id === id); return i < 0 ? 99 : i }
  const wn = (wc) => Number(String(wc).slice(1)) + (String(wc).startsWith('+') ? 0.5 : 0)
  return [...list].sort((a, b) =>
    ci(a.category_id) - ci(b.category_id) || wn(a.weight_class) - wn(b.weight_class) ||
    String(a.gender).localeCompare(String(b.gender)) || a.number - b.number)
}

// br.withdrawn = { regId: 'Травма' } — жарыстан шыққан спортшылар.
// Шыққан спортшының қарсыласы автоматты түрде жеңеді (walkover).
function autoWinner(a, b, wd, deadA = false, deadB = false) {
  if (a && b) {
    if (wd[a] && !wd[b]) return b
    if (wd[b] && !wd[a]) return a
    return undefined
  }
  if (a && deadB && !wd[a]) return a
  if (b && deadA && !wd[b]) return b
  return undefined
}

function mk(key, title, a, b, manual, wd, deadA, deadB) {
  const auto = manual ? undefined : autoWinner(a, b, wd, deadA, deadB)
  return { key, title, a, b, winner: manual || auto, walkover: !!auto }
}

/** Сетка жекпе-жектері: [{key, title, a, b, winner, walkover}] */
export function bracketMatches(br) {
  const s = br.seeds || []
  const w = br.winners || {}
  const wd = br.withdrawn || {}
  if (s.length === 4) {
    const m1 = mk('semi1', 'Жартылай финал', s[0], s[1], w.semi1, wd)
    const m2 = mk('semi2', 'Жартылай финал', s[2], s[3], w.semi2, wd)
    const dead1 = !!(wd[s[0]] && wd[s[1]]), dead2 = !!(wd[s[2]] && wd[s[3]])
    return [m1, m2, mk('final', 'Финал', m1.winner || null, m2.winner || null, w.final, wd, dead1, dead2)]
  }
  if (s.length === 3) {
    const m1 = mk('semi1', 'Жартылай финал', s[0], s[1], w.semi1, wd)
    const dead1 = !!(wd[s[0]] && wd[s[1]])
    return [m1, mk('final', 'Финал', m1.winner || null, s[2], w.final, wd, dead1, false)]
  }
  if (s.length === 2) return [mk('final', 'Финал', s[0], s[1], w.final, wd)]
  return []
}

/** regId → орын (1,2,3). Шыққан спортшы бірде-бір жекпе-жек ұтпаса — орынсыз */
export function bracketPlaces(br) {
  const s = br.seeds || []
  const wd = br.withdrawn || {}
  const res = {}
  if (s.length === 1) { if (!wd[s[0]]) res[s[0]] = 1; return res }
  const ms = bracketMatches(br)
  const wonAny = new Set(ms.filter((m) => m.winner && !m.walkover).map((m) => m.winner))
  const give = (id, place) => { if (!wd[id] || wonAny.has(id)) res[id] = place }
  for (const m of ms) {
    if (!m.winner) continue
    const loser = m.winner === m.a ? m.b : m.a
    if (m.key === 'final') { res[m.winner] = 1; if (loser) give(loser, 2) } else if (loser) give(loser, 3)
  }
  return res
}

/** Жеңімпазды белгілеу (қайта басса — алынады). Финалды керек болса тазалайды */
export function setWinner(br, key, regId) {
  const w = { ...(br.winners || {}) }
  const cur = bracketMatches(br).find((m) => m.key === key)
  w[key] = cur && cur.winner === regId && !cur.walkover ? undefined : regId
  if (key !== 'final') {
    const fin = bracketMatches({ ...br, winners: w }).find((m) => m.key === 'final')
    if (w.final && fin && w.final !== fin.a && w.final !== fin.b) delete w.final
  }
  Object.keys(w).forEach((k) => w[k] === undefined && delete w[k])
  return w
}

/** Рейтинг: {athletes: {athleteId: {...}}, coaches: {...}} */
export function computeRating(data, competitionId = null) {
  const regs = Object.fromEntries(data.registrations.map((r) => [r.id, r]))
  const aths = Object.fromEntries(data.athletes.map((a) => [a.id, a]))
  const athletes = {}, coaches = {}
  const bump = (map, id, place) => {
    const o = (map[id] ||= { id, points: 0, 1: 0, 2: 0, 3: 0 })
    o.points += POINTS[place]; o[place]++
  }
  for (const br of data.brackets) {
    if (competitionId && br.competition_id !== competitionId) continue
    for (const [regId, place] of Object.entries(bracketPlaces(br))) {
      const a = aths[regs[regId]?.athlete_id]
      if (!a) continue
      bump(athletes, a.id, place)
      bump(coaches, a.coach_id, place)
    }
  }
  const sort = (m) => Object.values(m).sort((x, y) => y.points - x.points || y[1] - x[1] || y[2] - x[2] || y[3] - x[3])
  return { athletes: sort(athletes), coaches: sort(coaches) }
}
