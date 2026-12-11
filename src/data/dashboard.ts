import type { Booking } from '../types/booking'
import type { PlannedEvent } from '../types/planner'

// Placeholder data so the dashboard overview has something to show for the demo account.
// The planner and bookings features own the real data; replace via dashboard.service.ts.
export const mockPlannedEvents: PlannedEvent[] = [
  { id: 'pe-1', title: 'Engagement dinner for Nour & Karim', eventDate: '2027-02-12', location: 'Stanley Bridge, Alexandria', guestCount: 40, budget: 60000 },
  { id: 'pe-2', title: 'Mariam’s graduation party', eventDate: '2027-07-03', location: 'Smouha, Alexandria', guestCount: 85, budget: 90000 },
  { id: 'pe-3', title: 'Garden wedding celebration', eventDate: '2027-10-22', location: 'Borg El Arab, Alexandria', guestCount: 220, budget: 350000 },
]

export const mockBookings: Booking[] = [
  { id: 'bk-1', providerId: 'sample-venue', eventId: 'pe-1', date: '2027-02-12', status: 'confirmed', totalPrice: 15000 },
  { id: 'bk-2', providerId: 'sample-venue', eventId: 'pe-3', date: '2027-10-22', status: 'pending', totalPrice: 42000 },
]
