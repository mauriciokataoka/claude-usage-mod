export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

declare module 'claude-code' {
  interface PluginState {
    'seu-uso': { limits: Shaped<Limit[]>; cost: Shaped<number | null> }
  }
}
