const MAX_FILE_BYTES = 5 * 1024 * 1024
const OUTPUT_SIZE = 256

/** Crops to a centered square, scales down and returns a compact JPEG data URL for the profile photo. */
export async function readAvatarFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file (JPG, PNG or WebP).')
  if (file.size > MAX_FILE_BYTES) throw new Error('That image is larger than 5 MB. Choose a smaller one.')

  const url = URL.createObjectURL(file)
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () => reject(new Error('We could not read that image. Try another file.'))
      element.src = url
    })
    const side = Math.min(image.width, image.height)
    const canvas = document.createElement('canvas')
    canvas.width = OUTPUT_SIZE
    canvas.height = OUTPUT_SIZE
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Your browser cannot process images. Try a different browser.')
    context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
    return canvas.toDataURL('image/jpeg', 0.85)
  } finally {
    URL.revokeObjectURL(url)
  }
}
