import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const PANE = 'seu-uso'
const limits = atom({ plugin: 'seu-uso', key: 'limits' } as const, [], {
  shape: 'limits-1',
})

const cost = atom({ plugin: 'seu-uso', key: 'cost' } as const, null, {
  shape: 'cost-1',
})
const cor = (p: number) => (p >= 85 ? 'red' : p >= 65 ? 'yellow' : 'blue')
// ponytail: projeção linear do ritmo semanal; sem janela de 7 dias, sem mensagem
const status = (l?: { percentUsed: number; resetsAt?: string }) => {
  if (!l?.resetsAt) return ''
  const WEEK = 7 * 864e5
  const gone = 1 - (new Date(l.resetsAt).getTime() - Date.now()) / WEEK
  if (gone < 0.05) return ''
  const ok = l.percentUsed / gone <= 100
  const d = new Date(l.resetsAt)
  const quando = `${d.getDate()} de ${MESES[d.getMonth()]}`
  return ok
    ? `Dentro do previsto. Você deve chegar à redefinição de ${quando} com folga.`
    : `Acima do ritmo. Você pode atingir o limite antes da redefinição de ${quando}.`
}
const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
const DIAS = ['domingo', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.']
const two = (n: number) => String(n).padStart(2, '0')
const reinicia = (iso?: string) => {
  if (!iso) return ''
  const d = new Date(iso)
  return `Reinicia ${DIAS[d.getDay()]}, ${two(d.getHours())}:${two(d.getMinutes())}`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'uso', description: 'Abrir o painel Seu uso' })
    void $.ui.open({ id: PANE, title: 'Seu uso' })
    const u = await $.session.usage()
    await update($, limits, () => u.rateLimits)
    await update($, cost, () => u.cost?.usd ?? null)
    return next(e)
  })

  on('command.run', { command: 'uso' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Seu uso' })
    return { text: 'Painel de uso aberto.' }
  })

  on('session.measure', async ($, e, next) => {
    await update($, limits, () => e.rateLimits)
    const u = await $.session.usage()
    await update($, cost, () => u.cost?.usd ?? null)
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, limits)
    const usd = await read($, cost)
    const rows = [
      ['Sessão atual', list.find(l => l.kind === 'five_hour')],
      ['Esta semana', list.find(l => l.kind === 'seven_day')],
    ] as const

    return (
      <Box flexDirection="column" gap={1}>
        <Text bold>{status(rows[1][1]) || 'Aguardando dados de uso…'}</Text>
        {rows.map(([name, l]) => {
          const pct = Math.max(0, Math.min(100, l?.percentUsed ?? 0))
          return (
            <Box flexDirection="column">
              <Box justifyContent="space-between">
                <Text bold>{name}</Text>
                <Text dimColor>{l ? `${Math.round(pct)}% usado` : '—'}</Text>
              </Box>
              <Box width="100%">
                <Box width={`${pct}%`} backgroundColor={cor(pct)} height={1} />
                <Box flexGrow={1} backgroundColor="gray" height={1} />
              </Box>
              <Text dimColor>{reinicia(l?.resetsAt)}</Text>
            </Box>
          )
        })}
        {usd !== null && <Text dimColor>Custo da sessão: US$ {usd.toFixed(2)}</Text>}
      </Box>
    )
  })
}
