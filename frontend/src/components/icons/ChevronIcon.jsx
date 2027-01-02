const ROTATION = { down: 0, left: 90, right: -90 }

/** Flecha redondeada. `direction`: 'down' | 'left' | 'right'. */
export default function ChevronIcon({ direction = 'down' }) {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M2.5 5 L10 15 L17.5 5"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={`rotate(${ROTATION[direction]} 10 10)`}
      />
    </svg>
  )
}
