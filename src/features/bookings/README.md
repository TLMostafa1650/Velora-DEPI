# Bookings feature

Booking requests and booking management for customers.

| Route | Page |
| --- | --- |
| `/services/:providerId/book` (`?package=<id>`) | `BookingRequestPage` — request form with live estimate |
| `/dashboard/bookings` (`?status=pending`) | `MyBookingsPage` — status filter, cancel |
| `/dashboard/bookings/:bookingId` | `BookingDetailsPage` — details, progress, edit, cancel |
| `/dashboard/bookings/:bookingId/edit` | `EditBookingPage` — pending requests only |

## Rules
- Statuses: `pending` → `confirmed` or `cancelled`. A confirmed booking whose date has passed is *displayed* as "Completed" (not stored).
- A customer can edit a **pending** request and cancel a **pending or confirmed** one, while the event date has not passed.
- A date is unavailable if the provider blocked it or any customer's booking there is confirmed. One open request per customer, provider and day.
- Estimated total = chosen package price, or the provider's starting price. The provider confirms the final quote.

## Mock backend
`src/services/bookings.service.ts` keeps all bookings in localStorage (`eventora.mock.bookings`). There is no provider side yet, so new requests stay *pending*. The demo account is seeded with one booking in every state. Replace the function bodies with API calls; signatures and `BookingError` codes can stay the same.
