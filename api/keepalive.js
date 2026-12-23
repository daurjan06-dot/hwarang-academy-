// Supabase тегін жобасы 7 күн қолданылмаса тоқтап қалады.
// Vercel бұл функцияны күн сайын шақырады (vercel.json → crons), сонда база «оянып» тұрады.
export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return res.status(200).json({ ok: false, reason: 'Supabase кілттері қойылмаған' })
  try {
    const r = await fetch(`${url}/rest/v1/rpc/keepalive`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: '{}',
    })
    const text = await r.text()
    return res.status(200).json({ ok: r.ok, status: r.status, at: new Date().toISOString(), db: text.slice(0, 80) })
  } catch (e) {
    return res.status(200).json({ ok: false, error: String(e.message || e) })
  }
}
