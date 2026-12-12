import { getTotalBudget } from '../features/budget/services/budget.service'
import { getMyEvents } from '../features/events/services/myEvents.service'
import type { Booking } from '../types/booking'
import type { PlannedEvent } from '../types/planner'
import { getMyBookings } from './bookings.service'

export interface DashboardSummary {
  events: PlannedEvent[]
  bookings: Booking[]
}

/** Events come from the events feature and bookings from the bookings service, so the overview is always real data. */
export async function getDashboardSummary(userId: string): Promise<DashboardSummary> {
  const [events, bookings] = await Promise.all([getMyEvents(), getMyBookings(userId)])
  return {
    events: events.map((event) => ({
      id: event.id,
      title: event.title,
      eventDate: event.date,
      location: event.location,
      guestCount: event.maxGuests,
      budget: getTotalBudget(event.id),
    })),
    bookings,
  }
}
