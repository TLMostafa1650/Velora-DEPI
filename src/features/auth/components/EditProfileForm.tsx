import { Camera, Phone, UserRound } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { Avatar } from '../../../components/ui/Avatar'
import { Button } from '../../../components/ui/Button'
import { useForm } from '../../../hooks/useForm'
import type { User } from '../../../types/user'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../utils/errors'
import { readAvatarFile } from '../utils/image'
import { validateProfile } from '../validation'
import type { ProfileValues } from '../validation'

export const EDIT_PROFILE_FORM_ID = 'edit-profile-form'

interface EditProfileFormProps {
  user: User
  onSaved: () => void
  onSubmittingChange?: (submitting: boolean) => void
}

/** Renders only the form; the surrounding modal supplies Cancel and Save buttons (`form={EDIT_PROFILE_FORM_ID}`). */
export function EditProfileForm({ user, onSaved, onSubmittingChange }: EditProfileFormProps) {
  const { updateProfile } = useAuth()
  const fileInput = useRef<HTMLInputElement>(null)
  // `undefined` = unchanged, `null` = removed, string = new image.
  const [avatar, setAvatar] = useState<string | null | undefined>(undefined)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const form = useForm<ProfileValues>({ fullName: user.fullName, phone: user.phone ?? '' }, validateProfile)

  const previewSrc = avatar === undefined ? user.avatarUrl : avatar ?? undefined

  const onPickPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setPhotoError(null)
    try {
      setAvatar(await readAvatarFile(file))
    } catch (error) {
      setPhotoError(getErrorMessage(error))
    }
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null)
    onSubmittingChange?.(true)
    try {
      await updateProfile({ fullName: values.fullName, phone: values.phone, avatarUrl: avatar })
      onSaved()
    } catch (error) {
      setSubmitError(getErrorMessage(error))
    } finally {
      onSubmittingChange?.(false)
    }
  })

  return (
    <form id={EDIT_PROFILE_FORM_ID} onSubmit={onSubmit} noValidate className="space-y-5">
      {submitError && <ErrorMessage title="Your changes were not saved" message={submitError} />}

      <div className="flex items-center gap-4">
        <Avatar name={form.values.fullName || user.fullName} src={previewSrc} size="xl" />
        <div>
          <input ref={fileInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Upload profile photo" onChange={onPickPhoto} />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => fileInput.current?.click()}>
              <Camera className="h-4 w-4" aria-hidden="true" />
              {previewSrc ? 'Change photo' : 'Upload photo'}
            </Button>
            {previewSrc && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setAvatar(null)}>
                Remove
              </Button>
            )}
          </div>
          <p className="mt-2 text-xs text-muted-dark">JPG, PNG or WebP, up to 5 MB.</p>
          {photoError && <p role="alert" className="mt-1 text-sm text-red-800">{photoError}</p>}
        </div>
      </div>

      <FormField label="Full name" error={form.errors.fullName}>
        {(field) => (
          <Input
            {...field}
            name="fullName"
            icon={UserRound}
            autoComplete="name"
            value={form.values.fullName}
            onChange={(event) => form.setValue('fullName', event.target.value)}
            onBlur={() => form.touch('fullName')}
          />
        )}
      </FormField>

      <FormField label="Email" hint="Your email is used to log in and can’t be changed here.">
        {(field) => <Input {...field} type="email" value={user.email} disabled readOnly />}
      </FormField>

      <FormField label="Phone number" optional error={form.errors.phone}>
        {(field) => (
          <Input
            {...field}
            type="tel"
            name="phone"
            icon={Phone}
            autoComplete="tel"
            placeholder="+20 100 123 4567"
            value={form.values.phone}
            onChange={(event) => form.setValue('phone', event.target.value)}
            onBlur={() => form.touch('phone')}
          />
        )}
      </FormField>
    </form>
  )
}
