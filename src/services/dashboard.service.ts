import { mockBookings, mockPlannedEvents } from '../data/dashboard'
import type { Booking } from '../types/booking'
import type { PlannedEvent } from '../types/planner'
import { DEMO_USER_ID } from './auth.service'

export interface DashboardSummary {
  events: PlannedEvent[]
  bookings: Booking[]
}

// Replace with real planner/bookings API calls when those features land.
// Only the demo account has sample data; new accounts start empty on purpose.
export async function getDashboardSummary(userId: string): Promise<DashboardSummary> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return userId === DEMO_USER_ID
    ? { events: mockPlannedEvents, bookings: mockBookings }
    : { events: [], bookings: [] }
}
