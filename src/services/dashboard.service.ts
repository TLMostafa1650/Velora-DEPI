import { mockPlannedEvents } from '../data/dashboard'
import type { Booking } from '../types/booking'
import type { PlannedEvent } from '../types/planner'
import { DEMO_USER_ID } from './auth.service'
import { getMyBookings } from './bookings.service'

export interface DashboardSummary {
  events: PlannedEvent[]
  bookings: Booking[]
}

// Replace with real planner API calls when that feature lands. Bookings come from the
// bookings service. Only the demo account has sample events; new accounts start empty on purpose.
export async function getDashboardSummary(userId: string): Promise<DashboardSummary> {
  const bookings = await getMyBookings(userId)
  return { events: userId === DEMO_USER_ID ? mockPlannedEvents : [], bookings }
}
