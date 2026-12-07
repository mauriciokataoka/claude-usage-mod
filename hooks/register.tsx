import { atom, update } from 'claude-code'
import type { Register } from 'claude-code'

const limits = atom({ plugin: 'seu-uso', key: 'limits' } as const, [], {
  shape: 'limits-1',
})

type L = { kind: string; percentUsed: number; resetsAt?: string }
// ponytail: o texto de $.ui.status não tem cor; cor só com StatusLine (terminal)
const linha = (list: L[]) =>
  (
    [
      ['5h', 'five_hour'],
      ['7d', 'seven_day'],
    ] as const
  )
    .map(([name, kind]) => {
      const l = list.find(x => x.kind === kind)
      if (!l) return `${name} —`
      const pct = Math.max(0, Math.min(100, l.percentUsed))
      const full = Math.round(pct / (100 / 18))
      return `${name} ${'▮'.repeat(full)}${'▯'.repeat(18 - full)} ${Math.round(pct)}%`
    })
    .join('\u00a0'.repeat(5))

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const u = await $.session.usage()
    await update($, limits, () => u.rateLimits)
    $.ui.status(linha(u.rateLimits))
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, limits, () => e.rateLimits)
    $.ui.status(linha(e.rateLimits))
    return next(e)
  })
}
