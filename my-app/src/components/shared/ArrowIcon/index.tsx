/**
 * A seta dos links. Desenhada, não o glifo "→": o caractere muda de peso e de
 * altura conforme a fonte do aparelho, e num Android sem a fonte certa vira um
 * traço torto ao lado de um texto alinhado.
 */
export default function ArrowIcon({ size = 14, back = false }: { size?: number; back?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ flexShrink: 0, transform: back ? 'scaleX(-1)' : undefined }}
    >
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  )
}
