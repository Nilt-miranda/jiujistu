// Logo sem fundo. São duas imagens porque as letras brancas sumiriam no modo claro.
export default function Mark({ className }: { className: string }) {
  return (
    <>
      <img src="/mark-dark.png" alt="Jiu Rat" width={520} height={432} className={`dark-only h-auto ${className}`} />
      <img src="/mark-light.png" alt="Jiu Rat" width={520} height={432} className={`light-only h-auto ${className}`} />
    </>
  )
}
