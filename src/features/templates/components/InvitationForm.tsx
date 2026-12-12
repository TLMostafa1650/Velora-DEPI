import { ImagePlus, Loader2 } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { Textarea } from '../../../components/forms/Textarea'
import { Button } from '../../../components/ui/Button'
import { processCoverImage } from '../../events/utils/imageUpload'
import { COLOR_PRESETS, fieldConfig } from '../constants'
import type { InvitationData, InvitationField } from '../types'

interface InvitationFormProps {
  data: InvitationData
  fields: InvitationField[]
  required: InvitationField[]
  errors: Partial<Record<InvitationField, string>>
  onChange: (next: InvitationData) => void
}

/** Fields come from the selected template, so each template only asks for what it shows. */
export function InvitationForm({ data, fields, required, errors, onChange }: InvitationFormProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)

  const set = (key: InvitationField, value: string) => onChange({ ...data, [key]: value })

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    setPhotoError(null)
    setBusy(true)
    const result = await processCoverImage(file, { maxDimension: 800, maxLength: 200_000 })
    setBusy(false)
    if (result.ok) set('photo', result.dataUrl)
    else setPhotoError(result.message)
  }

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate className="grid gap-4 sm:grid-cols-2">
      {fields.map((key) => {
        const { label, kind, max, placeholder } = fieldConfig[key]
        const optional = !required.includes(key)

        if (kind === 'color') {
          return (
            <fieldset key={key} className="sm:col-span-2">
              <legend className="mb-1.5 text-sm font-medium text-ink">{label}</legend>
              <div className="flex flex-wrap items-center gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-label={`Use color ${preset}`}
                    aria-pressed={data.color.toLowerCase() === preset}
                    onClick={() => set('color', preset)}
                    style={{ backgroundColor: preset }}
                    className={`h-8 w-8 rounded-full ring-offset-2 transition duration-200 motion-safe:hover:scale-110 ${data.color.toLowerCase() === preset ? 'ring-2 ring-ink' : 'ring-1 ring-champagne-dark'}`}
                  />
                ))}
                <label className="ml-1 inline-flex items-center gap-2 text-sm text-muted-dark">
                  <span className="sr-only">Custom color</span>
                  <input type="color" value={/^#[0-9a-f]{6}$/i.test(data.color) ? data.color : '#b5446e'} onChange={(e) => set('color', e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-champagne-dark bg-white p-0.5" />
                  Custom
                </label>
              </div>
            </fieldset>
          )
        }

        if (kind === 'photo') {
          return (
            <div key={key} className="sm:col-span-2">
              <p className="mb-1.5 text-sm font-medium text-ink">{label} <span className="font-normal text-muted-dark">(optional)</span></p>
              <div className="flex flex-wrap items-center gap-3">
                {data.photo && <img src={data.photo} alt="Selected" className="h-16 w-16 rounded-xl object-cover" />}
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose a photo" onChange={(e) => void handlePhoto(e)} />
                <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()} disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
                  {data.photo ? 'Replace photo' : 'Upload photo'}
                </Button>
                {data.photo && <Button type="button" variant="ghost" size="sm" onClick={() => set('photo', '')}>Remove</Button>}
              </div>
              {photoError && <p role="alert" className="mt-2 text-sm text-red-800">{photoError}</p>}
            </div>
          )
        }

        const wide = kind === 'textarea' || key === 'venue' || key === 'message'
        return (
          <FormField key={key} label={label} optional={optional} error={errors[key]} className={wide ? 'sm:col-span-2' : ''}>
            {(field) =>
              kind === 'textarea' ? (
                <Textarea {...field} rows={3} maxLength={max} value={data[key]} placeholder={placeholder} onChange={(e) => set(key, e.target.value)} />
              ) : (
                <Input {...field} maxLength={max} value={data[key]} placeholder={placeholder} onChange={(e) => set(key, e.target.value)} />
              )
            }
          </FormField>
        )
      })}
    </form>
  )
}
