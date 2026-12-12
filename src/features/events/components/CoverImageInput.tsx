import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { processCoverImage } from '../utils/imageUpload'

interface CoverImageInputProps {
  /** A data URL, or an empty string when there is no image. */
  value: string
  onChange: (dataUrl: string) => void
}

export function CoverImageInput({ value, onChange }: CoverImageInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    // Reset so choosing the same file again still triggers onChange.
    input.value = ''
    if (!file) return

    setError(null)
    setIsProcessing(true)
    const result = await processCoverImage(file)
    setIsProcessing(false)

    if (result.ok) onChange(result.dataUrl)
    else setError(result.message)
  }

  function handleRemove() {
    setError(null)
    onChange('')
  }

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-ink">
        Cover image <span className="font-normal text-muted-dark">(optional)</span>
      </legend>

      <div className="relative aspect-video max-w-md overflow-hidden rounded-xl border border-dashed border-champagne-dark bg-champagne-light transition-colors duration-200 hover:border-burgundy">
        {/* key: swapping between "no image" and "image" fades the new content in. */}
        <div key={value ? 'image' : 'empty'} className="h-full w-full animate-fade-in">
          {value ? (
            <img src={value} alt="Cover preview" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
              <ImagePlus className="h-8 w-8" aria-hidden="true" />
              <span className="text-sm">No cover image yet</span>
            </div>
          )}
        </div>

        {isProcessing ? (
          <div className="absolute inset-0 flex animate-fade-in items-center justify-center bg-white/70">
            <Loader2 className="h-6 w-6 animate-spin text-muted-dark" aria-hidden="true" />
          </div>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            void handleFileChange(event)
          }}
          className="hidden"
          aria-label="Choose a cover image file"
          aria-describedby="cover-image-hint"
        />
        <Button
          type="button"
          variant="secondary"
          loading={isProcessing}
          onClick={() => fileInputRef.current?.click()}
        >
          {isProcessing ? null : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
          {isProcessing ? 'Processing…' : value ? 'Replace image' : 'Upload image'}
        </Button>
        {value ? (
          <Button type="button" variant="ghost" onClick={handleRemove} disabled={isProcessing}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Remove
          </Button>
        ) : null}
      </div>

      <p id="cover-image-hint" className="mt-2 text-sm text-muted-dark">
        JPEG, PNG or WebP, up to 8 MB. We resize it automatically.
      </p>
      {error ? (
        <p role="alert" className="mt-1.5 animate-fade-in text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}
