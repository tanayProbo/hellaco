// SlashItem — a row in the "/" slash-command autocomplete popup.

interface SlashItemProps {
  id?: string
  cmd: string
  desc: string
  active: boolean
  onPick: () => void
}

export function SlashItem({ id, cmd, desc, active, onPick }: SlashItemProps) {
  return (
    <button
      id={id}
      type="button"
      role="option"
      aria-selected={active}
      className="hellaco-slash-item"
      onClick={onPick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        padding: '11px 14px',
        border: 'none',
        borderBottom: '0.5px solid var(--hellaco-line)',
        background: active ? 'var(--hellaco-cream)' : 'transparent',
        cursor: 'pointer',
        textAlign: 'left',
        font: 'inherit',
      }}
    >
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          color: 'var(--hellaco-brand)',
          minWidth: 96,
        }}
      >
        {cmd}
      </span>
      <span style={{ fontSize: 13, color: 'var(--hellaco-muted)' }}>{desc}</span>
    </button>
  )
}
