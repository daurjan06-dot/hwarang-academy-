import { createClient } from '@supabase/supabase-js'
import { DEFAULT_CATEGORIES } from './categories.js'
import { createLocalApi } from './local.js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const DEMO = !url || !key

export const loginToEmail = (login) => `${login.trim().toLowerCase()}@hwarang.app`
export const validLogin = (login) => /^[a-z0-9_.-]{3,30}$/i.test(login.trim())

const TABLES = ['profiles', 'athletes', 'competitions', 'registrations', 'brackets']

function createSupabaseApi() {
  const sb = createClient(url, key)
  const ok = ({ data, error }) => {
    if (error) throw new Error(error.message)
    return data
  }
  return {
    async me() {
      const { data } = await sb.auth.getSession()
      const uid = data.session?.user?.id
      if (!uid) return null
      return ok(await sb.from('profiles').select('*').eq('id', uid).maybeSingle())
    },
    async signIn(login, password) {
      const { error } = await sb.auth.signInWithPassword({ email: loginToEmail(login), password })
      if (error) throw new Error('Логин немесе құпиясөз қате')
      return this.me()
    },
    async signUp({ login, password, full_name, phone }) {
      const { error } = await sb.auth.signUp({
        email: loginToEmail(login),
        password,
        options: { data: { full_name, phone, login: login.trim().toLowerCase() } },
      })
      if (error) throw new Error(error.message.includes('registered') ? 'Бұл логин бос емес' : error.message)
      return this.me()
    },
    async signOut() { await sb.auth.signOut() },
    async loadAll() {
      const res = {}
      await Promise.all(TABLES.map(async (t) => { res[t] = ok(await sb.from(t).select('*')) }))
      const settings = ok(await sb.from('settings').select('*'))
      res.settings = Object.fromEntries(settings.map((s) => [s.key, s.value]))
      res.settings.categories ||= DEFAULT_CATEGORIES
      const rc = await sb.from('receipts').select('registration_id')
      res.receiptIds = rc.error ? [] : rc.data.map((r) => r.registration_id)
      return res
    },
    async insert(table, row) { return ok(await sb.from(table).insert(row).select().single()) },
    async update(table, id, patch) { return ok(await sb.from(table).update(patch).eq('id', id).select().single()) },
    async remove(table, id) { ok(await sb.from(table).delete().eq('id', id)) },
    async replaceBrackets(competitionId, rows) {
      ok(await sb.from('brackets').delete().eq('competition_id', competitionId))
      if (rows.length) ok(await sb.from('brackets').insert(rows.map((r) => ({ ...r, competition_id: competitionId }))))
    },
    async saveSetting(k, value) { ok(await sb.from('settings').upsert({ key: k, value })) },
    async insertMany(table, rows) { return ok(await sb.from(table).insert(rows).select()) },
    async getReceipt(regId) { return ok(await sb.from('receipts').select('*').eq('registration_id', regId).maybeSingle()) },
    async saveReceipt(regId, data, mime) { ok(await sb.from('receipts').upsert({ registration_id: regId, data, mime, uploaded_at: new Date().toISOString() })) },
    async removeReceipt(regId) { ok(await sb.from('receipts').delete().eq('registration_id', regId)) },
    async allReceipts() { return ok(await sb.from('receipts').select('*')) },
    async adminSetPassword(uid, password) {
      const { error } = await sb.rpc('admin_set_password', { uid, new_password: password })
      if (error) throw new Error(error.message.includes('function') ? 'Алдымен 3-жаңарту SQL кодын іске қосыңыз' : error.message)
    },
    async changePassword(password) {
      const { error } = await sb.auth.updateUser({ password })
      if (error) throw new Error(error.message)
    },
  }
}

export const api = DEMO ? createLocalApi() : createSupabaseApi()
