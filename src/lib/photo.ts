// Reduz a foto no próprio celular antes do upload (economiza espaço e dados).
export async function compress(file: File, max = 1600): Promise<Blob> {
  const img = await createImageBitmap(file).catch(() => {
    throw new Error('Não consegui ler essa imagem. Tente uma foto JPG ou PNG.')
  })
  const scale = Math.min(1, max / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return new Promise((ok, fail) =>
    canvas.toBlob((b) => (b ? ok(b) : fail(new Error('Falha ao processar a foto.'))), 'image/jpeg', 0.82),
  )
}
