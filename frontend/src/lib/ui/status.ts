export interface StatusMeta {
  bg: string
  fg: string
  dot: string
  text: string
}

const STATUS_MAP: Record<string, StatusMeta> = {
  working:    { bg: 'var(--hellaco-working-tint)', fg: 'var(--hellaco-working-fg)', dot: 'var(--hellaco-working)', text: 'working' },
  'on-watch': { bg: 'var(--hellaco-trust-tint)',   fg: 'var(--hellaco-trust)',      dot: 'var(--hellaco-trust)',   text: 'on watch' },
  done:       { bg: 'var(--hellaco-success-tint)', fg: 'var(--hellaco-success-fg)', dot: 'var(--hellaco-success)', text: 'done' },
  blocked:    { bg: 'var(--hellaco-danger-tint)',  fg: 'var(--hellaco-danger-fg)',  dot: 'var(--hellaco-danger)',  text: 'blocked' },
}

export function statusMeta(st: string): StatusMeta {
  return STATUS_MAP[st] ?? { bg: 'var(--hellaco-surface)', fg: 'var(--hellaco-muted)', dot: 'var(--hellaco-muted)', text: st }
}
