import { CalendarCheck, CalendarHeart, Ticket } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { LoadingState } from '../../../components/feedback/LoadingState'
import { SuccessMessage } from '../../../components/feedback/SuccessMessage'
import { Button } from '../../../components/ui/Button'
import { PageHeader } from '../../../components/ui/PageHeader'
import { daysUntil, formatDate } from '../../../lib/date'
import { getDashboardSummary } from '../../../services/dashboard.service'
import type { DashboardSummary } from '../../../services/dashboard.service'
import { useAuth } from '../../auth/hooks/useAuth'
import { QuickActions } from '../components/QuickActions'
import { SummaryCard } from '../components/SummaryCard'
import { UpcomingEvents } from '../components/UpcomingEvents'

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; summary: DashboardSummary }

export function DashboardOverviewPage() {
  const { user } = useAuth()
  const userId = user?.id
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [isNewAccount] = useState(() => (user ? Date.now() - new Date(user.createdAt).getTime() < 120_000 : false))

  useEffect(() => {
    if (!userId) return
    let active = true
    setState({ status: 'loading' })
    getDashboardSummary(userId)
      .then((summary) => active && setState({ status: 'ready', summary }))
      .catch(() => active && setState({ status: 'error' }))
    return () => {
      active = false
    }
  }, [userId, attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  if (!user) return null
  const firstName = user.fullName.trim().split(/\s+/)[0]

  return (
    <>
      <PageHeader
        title={isNewAccount ? `Welcome, ${firstName}` : `Welcome back, ${firstName}`}
        description="Here is where your events and bookings stand today."
      />

      {isNewAccount && (
        <SuccessMessage className="mb-6" title="Your account is ready" message="Start by planning your first event or browsing services." />
      )}

      {state.status === 'loading' && <LoadingState label="Loading your overview…" />}

      {state.status === 'error' && (
        <ErrorMessage
          title="We could not load your overview"
          message="Check your connection and try again."
          action={<Button size="sm" variant="secondary" onClick={retry}>Try again</Button>}
        />
      )}

      {state.status === 'ready' && <Overview summary={state.summary} />}
    </>
  )
}

function Overview({ summary }: { summary: DashboardSummary }) {
  const upcoming = summary.events
    .filter((event) => daysUntil(event.eventDate) >= 0)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
  const activeBookings = summary.bookings.filter((booking) => booking.status !== 'cancelled')
  const pending = activeBookings.filter((booking) => booking.status === 'pending').length

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard icon={CalendarHeart} label="My events" value={summary.events.length} detail={summary.events.length ? 'Events you are planning' : 'Nothing planned yet'} />
        <SummaryCard icon={CalendarCheck} label="Upcoming events" value={upcoming.length} detail={upcoming.length ? `Next: ${formatDate(upcoming[0].eventDate)}` : 'No dates ahead'} />
        <SummaryCard icon={Ticket} label="My bookings" value={activeBookings.length} detail={pending ? `${pending} awaiting confirmation` : 'No bookings waiting'} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <UpcomingEvents events={upcoming.slice(0, 3)} />
        <QuickActions />
      </div>
    </div>
  )
}
