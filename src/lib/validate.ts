// No lugar do balão do navegador: marca o primeiro campo com problema e devolve a mensagem.
// O formulário precisa de noValidate, e cada campo, de data-label.
export function firstProblem(form: HTMLFormElement) {
  const field = form.querySelector<HTMLInputElement>('input:invalid')
  if (!field) return ''
  field.setAttribute('aria-invalid', 'true')
  field.addEventListener('input', () => field.removeAttribute('aria-invalid'), { once: true })
  field.focus()

  const label = field.dataset.label ?? 'este campo'
  const Label = label.charAt(0).toUpperCase() + label.slice(1)
  const { valueMissing, tooShort, rangeUnderflow, rangeOverflow } = field.validity
  if (valueMissing) return `Preencha ${label}.`
  if (tooShort) return `${Label} precisa ter ao menos ${field.minLength} caracteres.`
  if (field.type === 'date' && rangeOverflow) return 'A data não pode ser no futuro.'
  if (rangeUnderflow || rangeOverflow) return `${Label} vai de ${field.min} a ${field.max}.`
  return `Confira ${label}.`
}
