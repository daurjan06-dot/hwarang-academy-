import React, { useState } from 'react'
import { feeReport, exportCompetitionExcel } from '../lib/exports.js'
import { Empty } from '../ui.jsx'

const tg = (n) => `${Number(n || 0).toLocaleString('ru-RU')} ₸`

/** Взнос есебі: әр тренер бойынша */
export default function FeeTab({ ctx, comp }) {
  const { isAdmin, me, run } = ctx
  const rep = feeReport(ctx, comp)
  const rows = isAdmin ? rep.rows : rep.rows.filter((r) => r.coachId === me.id)
  const [open, setOpen] = useState(null)
  const t = isAdmin ? rep.total : rows[0] || { total: 0, paid: 0, unpaid: 0, receipts: 0, paidSum: 0, debt: 0 }

  if (!rep.rows.length) return <Empty>Әзірге ешкім тіркелмеген</Empty>
  return (
    <div>
      {!rep.fee && (
        <div className="notice">Взнос сомасы қойылмаған.{isAdmin ? ' Жоғарыдағы «✎ Өзгерту» → «Взнос» өрісіне бір баланың взносын жазыңыз.' : ''}</div>
      )}
      <div className="stats">
        <div><b>{t.total}</b><span>тіркелді</span></div>
        <div className="ok"><b>{t.paid}</b><span>төледі</span></div>
        <div className="bad"><b>{t.unpaid}</b><span>төлемеді</span></div>
      </div>
      {rep.fee > 0 && (
        <div className="stats">
          <div className="ok"><b className="money">{tg(t.paidSum)}</b><span>жиналды</span></div>
          <div className="bad"><b className="money">{tg(t.debt)}</b><span>қарыз</span></div>
        </div>
      )}
      <div className="card list-card">
        <div className="list-head">Тренерлер бойынша {rep.fee > 0 && <span className="muted">· 1 бала = {tg(rep.fee)}</span>}</div>
        {rows.map((r) => (
          <div key={r.coachId}>
            <button className="list-row fee-row" onClick={() => setOpen(open === r.coachId ? null : r.coachId)}>
              <div>
                <b>{r.coach}</b>
                <div className="muted small">{r.total} бала · чек: {r.receipts}{rep.fee > 0 && ` · жиналды ${tg(r.paidSum)}`}</div>
              </div>
              <div className="fee-nums">
                <span className="tag-win">{r.paid} ✓</span>
                {r.unpaid > 0 && <span className="tag-lose">{r.unpaid} ✕</span>}
              </div>
            </button>
            {open === r.coachId && r.unpaid > 0 && (
              <div className="fee-unpaid">
                <div className="muted small">Төлемегендер{rep.fee > 0 && ` · қарыз ${tg(r.debt)}`}:</div>
                {r.unpaidNames.map((n) => <div key={n}>• {n}</div>)}
              </div>
            )}
          </div>
        ))}
      </div>
      {isAdmin && <button className="btn ghost full" onClick={() => run(() => exportCompetitionExcel(ctx, comp))}>📊 Excel-ге жүктеу (нәтиже, қатысушылар, взнос)</button>}
    </div>
  )
}
