// Жас санаттары. Главный тренер «Профиль → Санаттар» бөлімінде өзгерте алады.
// start — ең жеңіл салмақ, step — қадам (кг), count — неше салмақ (+ соңғысынан ауыр санат өзі қосылады)
export const DEFAULT_CATEGORIES = [
  { id: 'kids67', name: 'Дети 6-7 жас', from: 2019, to: 2020, start: 18, step: 2, count: 10 },
  { id: 'kids89', name: 'Дети 8-9 жас', from: 2017, to: 2018, start: 20, step: 2, count: 12 },
  { id: 'kids1011', name: 'Дети 10-11 жас', from: 2015, to: 2016, start: 24, step: 2, count: 12 },
  { id: 'cadet', name: 'Кадет', from: 2012, to: 2014, start: 33, step: 2, count: 12 },
  { id: 'junior', name: 'Юниор', from: 2009, to: 2011, start: 45, step: 2, count: 14 },
]

export function weightClasses(cat) {
  if (!cat) return []
  const out = []
  for (let i = 0; i < cat.count; i++) out.push('-' + (cat.start + i * cat.step))
  out.push('+' + (cat.start + (cat.count - 1) * cat.step))
  return out
}

export function suggestCategory(cats, birthYear) {
  const y = Number(birthYear)
  return cats.find((c) => y >= Math.min(c.from, c.to) && y <= Math.max(c.from, c.to)) || null
}

export function suggestWeight(cat, weight) {
  const list = weightClasses(cat)
  const w = Number(weight)
  if (!list.length) return ''
  if (!w) return list[0]
  return list.find((wc) => wc.startsWith('-') && w <= Number(wc.slice(1))) || list[list.length - 1]
}

export const catLabel = (c) => (c ? `${c.name} (${Math.min(c.from, c.to)}-${Math.max(c.from, c.to)})` : '—')
export const wcLabel = (wc) => (wc ? wc + 'кг' : '')
export const genderLabel = (g) => (g === 'F' ? 'Қыз' : 'Ұл')

export const BELTS = [
  '10 гып', '9 гып', '8 гып', '7 гып', '6 гып', '5 гып', '4 гып', '3 гып', '2 гып', '1 гып',
  '1 пум', '2 пум', '1 дан', '2 дан', '3 дан', '4 дан', '5 дан',
]

export const WITHDRAW_REASONS = ['Ауырды', 'Травма', 'Келмеді', 'Шеттетілді']
