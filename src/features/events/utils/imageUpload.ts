const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_BYTES = 8 * 1024 * 1024
const MAX_DIMENSION = 1280
// Try a good quality first, then compress harder if the result is still large.
const QUALITIES = [0.82, 0.65, 0.5]
const MAX_OUTPUT_LENGTH = 500_000

export type CoverImageResult =
  | { ok: true; dataUrl: string }
  | { ok: false; message: string }

function fail(message: string): CoverImageResult {
  return { ok: false, message }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Image could not be decoded.'))
    image.src = src
  })
}

export interface ImageLimits {
  maxDimension?: number
  maxLength?: number
}

export async function processCoverImage(file: File, limits: ImageLimits = {}): Promise<CoverImageResult> {
  const maxDimension = limits.maxDimension ?? MAX_DIMENSION
  const maxLength = limits.maxLength ?? MAX_OUTPUT_LENGTH
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return fail('Use a JPEG, PNG or WebP image.')
  }
  if (file.size > MAX_FILE_BYTES) {
    return fail('This image is larger than 8 MB. Choose a smaller one.')
  }

  const objectUrl = URL.createObjectURL(file)

  try {
    const image = await loadImage(objectUrl)

    // Never enlarge: scale is capped at 1.
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight))
    const width = Math.max(1, Math.round(image.naturalWidth * scale))
    const height = Math.max(1, Math.round(image.naturalHeight * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d')
    if (!context) return fail('Your browser could not process this image.')

    // JPEG has no transparency, so paint white first (otherwise PNG gaps turn black).
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    context.drawImage(image, 0, 0, width, height)

    for (const quality of QUALITIES) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality)
      if (dataUrl.length <= maxLength) return { ok: true, dataUrl }
    }

    return fail('This image is too detailed to store. Try a smaller one.')
  } catch {
    return fail('We could not read this image. Try a different file.')
  } finally {
    // Always release the temporary URL, even when something fails.
    URL.revokeObjectURL(objectUrl)
  }
}