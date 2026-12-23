// Excel және бэкап файлдары
import { catLabel, wcLabel, genderLabel } from './categories.js'
import { bracketPlaces, computeRating, sortBrackets } from './brackets.js'

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const safe = (s) => String(s || '').replace(/[\\/:*?"<>|]+/g, ' ').trim()

// Кесте: тақырып жолы қалың әріппен
function sheet(name, header, rows, widths) {
  return {
    sheet: name.slice(0, 31),
    data: [header.map((h) => ({ value: h, fontWeight: 'bold', backgroundColor: '#F2E6BF' })),
      ...rows.map((r) => r.map((v) => ({ value: v === undefined || v === null ? '' : v })))],
    columns: (widths || header.map(() => 18)).map((width) => ({ width })),
    stickyRowsCount: 1,
  }
}

async function writeXlsx(sheets, fileName) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser')
  const blob = await writeXlsxFile(sheets).toBlob()
  downloadBlob(blob, fileName)
}

function helpers(ctx) {
  const { athleteById, profileById, cats } = ctx
  const coachName = (a) => profileById[a?.coach_id]?.full_name || ''
  const catName = (id) => catLabel(cats.find((c) => c.id === id))
  return { athleteById, profileById, cats, coachName, catName }
}

/** Бір жарыстың нәтижелері + қатысушылар + взнос */
function competitionSheets(ctx, comp) {
  const { data } = ctx
  const { athleteById, cats, coachName, catName } = helpers(ctx)
  const regs = data.registrations.filter((r) => r.competition_id === comp.id)
  const regById = Object.fromEntries(regs.map((r) => [r.id, r]))
  const brs = sortBrackets(data.brackets.filter((b) => b.competition_id === comp.id), cats)
  const receipts = new Set(data.receiptIds || [])

  const results = []
  for (const br of brs) {
    const places = bracketPlaces(br)
    const wd = br.withdrawn || {}
    const order = [...br.seeds].sort((x, y) => (places[x] || 9) - (places[y] || 9))
    for (const id of order) {
      const a = athleteById[regById[id]?.athlete_id]
      if (!a) continue
      results.push([catName(br.category_id), wcLabel(br.weight_class), genderLabel(br.gender), br.number,
        places[id] || '', places[id] ? { 1: 3, 2: 2, 3: 1 }[places[id]] : 0, a.full_name, a.birth_year, a.belt, coachName(a), wd[id] ? `Қатыспады: ${wd[id]}` : ''])
    }
  }
  const parts = regs.map((r) => {
    const a = athleteById[r.athlete_id]
    return [a?.full_name, a?.birth_year, genderLabel(r.gender), a?.belt, catName(r.category_id), wcLabel(r.weight_class), r.weight, coachName(a),
      r.paid ? 'Иә' : 'Жоқ', receipts.has(r.id) ? 'Бар' : '']
  }).sort((x, y) => String(x[7]).localeCompare(String(y[7])) || String(x[0]).localeCompare(String(y[0])))

  return [
    sheet('Нәтижелер', ['Санат', 'Салмақ', 'Жынысы', 'Сетка №', 'Орын', 'Балл', 'Аты-жөні', 'Туған жылы', 'Белбеу', 'Тренер', 'Ескерту'], results, [26, 10, 8, 9, 7, 7, 28, 11, 10, 24, 22]),
    sheet('Қатысушылар', ['Аты-жөні', 'Туған жылы', 'Жынысы', 'Белбеу', 'Санат', 'Салмақ санаты', 'Салмағы', 'Тренер', 'Взнос', 'Чек'], parts, [28, 11, 8, 10, 26, 13, 9, 24, 8, 8]),
    sheet('Взнос', ['Тренер', 'Тіркелді', 'Төледі', 'Төлемеді', 'Чек бар', 'Төленген сома', 'Қарыз', 'Төлемегендер'], feeReport(ctx, comp).rows.map((r) =>
      [r.coach, r.total, r.paid, r.unpaid, r.receipts, r.paidSum, r.debt, r.unpaidNames.join(', ')]), [24, 10, 9, 10, 9, 14, 10, 50]),
  ]
}

export async function exportCompetitionExcel(ctx, comp) {
  await writeXlsx(competitionSheets(ctx, comp), `hwarang-cup-results-${comp.date || today()}.xlsx`)
}

/** Рейтинг Excel */
export async function exportRatingExcel(ctx, rating, label) {
  const { athleteById, profileById, coachName } = helpers(ctx)
  await writeXlsx([
    sheet('Спортшылар', ['Орын', 'Аты-жөні', 'Туған жылы', 'Тренер', '🥇 1', '🥈 2', '🥉 3', 'Балл'],
      rating.athletes.map((r, i) => { const a = athleteById[r.id]; return [i + 1, a?.full_name, a?.birth_year, coachName(a), r[1], r[2], r[3], r.points] }), [7, 28, 11, 24, 6, 6, 6, 8]),
    sheet('Тренерлер', ['Орын', 'Тренер', '🥇 1', '🥈 2', '🥉 3', 'Балл'],
      rating.coaches.map((r, i) => [i + 1, profileById[r.id]?.full_name, r[1], r[2], r[3], r.points]), [7, 28, 6, 6, 6, 8]),
  ], `hwarang-cup-rating-${today()}.xlsx`)
  void label
}

/** Взнос есебі: тренер бойынша */
export function feeReport(ctx, comp) {
  const { data, athleteById, profileById } = ctx
  const fee = Number(comp.fee) || 0
  const receipts = new Set(data.receiptIds || [])
  const by = {}
  for (const r of data.registrations.filter((x) => x.competition_id === comp.id)) {
    const a = athleteById[r.athlete_id]
    if (!a) continue
    const o = (by[a.coach_id] ||= { coachId: a.coach_id, coach: profileById[a.coach_id]?.full_name || '—', total: 0, paid: 0, unpaid: 0, receipts: 0, unpaidNames: [] })
    o.total++
    if (r.paid) o.paid++; else { o.unpaid++; o.unpaidNames.push(a.full_name) }
    if (receipts.has(r.id)) o.receipts++
  }
  const rows = Object.values(by).map((o) => ({ ...o, paidSum: o.paid * fee, debt: o.unpaid * fee }))
    .sort((x, y) => y.unpaid - x.unpaid || x.coach.localeCompare(y.coach))
  const sum = (k) => rows.reduce((s, r) => s + r[k], 0)
  return { fee, rows, total: { total: sum('total'), paid: sum('paid'), unpaid: sum('unpaid'), receipts: sum('receipts'), paidSum: sum('paidSum'), debt: sum('debt') } }
}

/** Толық бэкап: JSON (қалпына келтіруге) */
export async function exportBackupJson(data, api) {
  let receipts = []
  try { receipts = await api.allReceipts() } catch {}
  const { receiptIds, ...rest } = data
  const blob = new Blob([JSON.stringify({ app: 'hwarang-cup', version: 1, created_at: new Date().toISOString(), ...rest, receipts }, null, 1)], { type: 'application/json' })
  downloadBlob(blob, `hwarang-cup-backup-${today()}.json`)
}

/** Толық бэкап: Excel (оқуға ыңғайлы) */
export async function exportBackupExcel(ctx) {
  const { data } = ctx
  const { profileById, coachName, catName } = helpers(ctx)
  const comps = [...data.competitions].sort((a, b) => String(a.date).localeCompare(String(b.date)))
  const sheets = [
    sheet('Тренерлер', ['Аты-жөні', 'Логин', 'Телефон', 'Рөлі', 'Расталған', 'Балалар саны'],
      data.profiles.map((p) => [p.full_name, p.login, p.phone, p.role === 'admin' ? 'главный тренер' : 'тренер', p.approved ? 'Иә' : 'Жоқ', data.athletes.filter((a) => a.coach_id === p.id).length]), [28, 14, 16, 16, 10, 12]),
    sheet('Балалар', ['Аты-жөні', 'Туған жылы', 'Жынысы', 'Салмағы', 'Белбеу', 'Қаласы', 'Тренер'],
      [...data.athletes].sort((a, b) => coachName(a).localeCompare(coachName(b)) || a.full_name.localeCompare(b.full_name))
        .map((a) => [a.full_name, a.birth_year, genderLabel(a.gender), a.weight, a.belt, a.city, coachName(a)]), [28, 11, 8, 9, 10, 14, 24]),
    sheet('Жарыстар', ['Атауы', 'Күні', 'Күйі', 'Взнос (₸)', 'Қатысушы'],
      comps.map((c) => [c.name, c.date, { registration: 'Тіркеу ашық', closed: 'Тіркеу жабық', finished: 'Аяқталды' }[c.status], c.fee || 0, data.registrations.filter((r) => r.competition_id === c.id).length]), [36, 12, 14, 10, 10]),
  ]
  const used = new Set(sheets.map((s) => s.sheet))
  comps.forEach((c, i) => {
    const [res] = competitionSheets(ctx, c)
    let name = safe(`${c.date || ''} ${c.name.replace('HWARANG CUP — ', '')}`).slice(0, 28) || 'Жарыс'
    if (used.has(name)) name = `${name.slice(0, 26)} ${i + 1}`
    used.add(name)
    sheets.push({ ...res, sheet: name })
  })
  const rating = computeRating(data)
  sheets.push(sheet('Жалпы рейтинг', ['Орын', 'Аты-жөні', 'Тренер', '🥇', '🥈', '🥉', 'Балл'],
    rating.athletes.map((r, i) => { const a = ctx.athleteById[r.id]; return [i + 1, a?.full_name, coachName(a), r[1], r[2], r[3], r.points] }), [7, 28, 24, 5, 5, 5, 8]))
  void profileById; void catName
  await writeXlsx(sheets, `hwarang-cup-${today()}.xlsx`)
}
