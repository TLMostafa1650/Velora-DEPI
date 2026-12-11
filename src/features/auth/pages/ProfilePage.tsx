import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Card } from '../../../components/cards/Card'
import { SuccessMessage } from '../../../components/feedback/SuccessMessage'
import { Avatar } from '../../../components/ui/Avatar'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { PageHeader } from '../../../components/ui/PageHeader'
import { formatDate } from '../../../lib/date'
import { EDIT_PROFILE_FORM_ID, EditProfileForm } from '../components/EditProfileForm'
import { useAuth } from '../hooks/useAuth'

export function ProfilePage() {
  const { user } = useAuth()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  if (!user) return null

  const details: { label: string; value: string }[] = [
    { label: 'Full name', value: user.fullName },
    { label: 'Email address', value: user.email },
    { label: 'Phone number', value: user.phone || 'Not added yet' },
    { label: 'Member since', value: formatDate(user.createdAt) },
    { label: 'Account type', value: 'Customer' },
    { label: 'Sign-in method', value: 'Email and password' },
  ]

  return (
    <>
      <PageHeader
        title="Your profile"
        description="Manage how you appear on Eventora and the details we use to reach you."
        actions={
          <Button
            onClick={() => {
              setSaved(false)
              setEditing(true)
            }}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit profile
          </Button>
        }
      />

      {saved && <SuccessMessage className="mb-6" title="Profile updated" message="Your changes have been saved." />}

      <Card padding="lg">
        <div className="flex flex-col items-center gap-5 border-b border-champagne pb-8 text-center sm:flex-row sm:text-left">
          <Avatar name={user.fullName} src={user.avatarUrl} size="xl" />
          <div className="min-w-0">
            <h2 className="font-display text-3xl font-semibold text-ink">{user.fullName}</h2>
            <p className="mt-1 break-words text-muted-dark">{user.email}</p>
          </div>
        </div>
        <dl className="grid gap-x-8 gap-y-6 pt-8 sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-muted-dark">{item.label}</dt>
              <dd className="mt-1 break-words text-base font-medium text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Modal
        open={editing}
        onClose={() => !saving && setEditing(false)}
        title="Edit profile"
        description="Update your name, photo and phone number."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" form={EDIT_PROFILE_FORM_ID} loading={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
          </>
        }
      >
        <EditProfileForm
          user={user}
          onSubmittingChange={setSaving}
          onSaved={() => {
            setEditing(false)
            setSaved(true)
          }}
        />
      </Modal>
    </>
  )
}
