function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function getScaledSize(width, height, maxDimension) {
  if (!width || !height) return { width, height }
  const maxSide = Math.max(width, height)
  if (maxSide <= maxDimension) return { width, height }
  const scale = maxDimension / maxSide
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

async function canvasToBlob(canvas, { mimeType, quality }) {
  return await new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality)
  })
}

/**
 * Optimiza una imagen usando Canvas API (resize + WebP).
 * Objetivo: max 800px y tamaño final bajo targetBytes (p.ej. 50–75KB) si es posible.
 *
 * @param {File} file
 * @param {Object} options
 * @param {number} [options.maxDimension=800]
 * @param {number} [options.targetBytes=75000]
 * @param {string} [options.mimeType='image/webp']
 * @param {number} [options.maxInputBytes=10485760] 10MB
 * @returns {Promise<{file: File, width: number, height: number, bytes: number, quality: number}>}
 */
export async function optimizeProductImage(file, options = {}) {
  const maxDimension = options.maxDimension ?? 800
  const targetBytes = options.targetBytes ?? 75_000
  const mimeType = options.mimeType ?? 'image/webp'
  const maxInputBytes = options.maxInputBytes ?? 10 * 1024 * 1024

  if (!file) throw new Error('No se recibió archivo de imagen.')
  if (!file.type?.startsWith('image/')) throw new Error('El archivo seleccionado no es una imagen.')
  if (file.size > maxInputBytes) throw new Error(`La imagen no puede superar ${Math.round(maxInputBytes / 1024 / 1024)}MB.`)

  const bitmap = await createImageBitmap(file)
  const { width: outW, height: outH } = getScaledSize(bitmap.width, bitmap.height, maxDimension)

  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) throw new Error('No se pudo inicializar el canvas para optimizar la imagen.')

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, outW, outH)

  // Estrategia: empezar con calidad alta y bajar hasta cumplir targetBytes (o llegar al mínimo).
  let quality = 0.82
  let blob = await canvasToBlob(canvas, { mimeType, quality })
  if (!blob) throw new Error('No se pudo generar la imagen optimizada.')

  const minQuality = 0.45
  while (blob.size > targetBytes && quality > minQuality) {
    quality = clamp(quality - 0.07, minQuality, 0.95)
    blob = await canvasToBlob(canvas, { mimeType, quality })
    if (!blob) break
  }

  if (!blob) throw new Error('No se pudo generar la imagen optimizada.')

  const baseName = (file.name || 'product').replace(/\.[^.]+$/, '')
  const outFile = new File([blob], `${baseName}.webp`, { type: mimeType, lastModified: Date.now() })

  return { file: outFile, width: outW, height: outH, bytes: outFile.size, quality }
}

