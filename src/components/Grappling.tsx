// Dois lutadores fazendo pegada, no mesmo traço dos ícones do lucide.
export default function Grappling({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5" cy="4.5" r="2.3" />
      <circle cx="19" cy="4.5" r="2.3" />
      {/* braços: um por cima, no ombro; o outro por baixo, na cintura */}
      <path d="M4.5 9.5 11 8l7 3" />
      <path d="M19.5 9.5 14 14l-7.5-1" />
      {/* tronco e pernas */}
      <path d="M4.5 9.5 6 15l-3.5 6M6 15l3.5 2.5L9 21" />
      <path d="M19.5 9.5 18 15l3.5 6M18 15l-3.5 2.5L15 21" />
    </svg>
  )
}
