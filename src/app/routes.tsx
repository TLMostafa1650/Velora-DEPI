import { Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import { MainLayout } from '../components/layout/MainLayout'
import { GuestRoute } from '../components/navigation/GuestRoute'
import { ProtectedRoute } from '../components/navigation/ProtectedRoute'
import { HomePage } from '../features/home/pages/HomePage'
import { NotFoundPage } from '../features/misc/pages/NotFoundPage'

// Pages load on demand so the first visit downloads only what it needs.
export const routes: RouteObject[] = [
  // Public page for guests: no account, no site navigation.
  { path: '/invitation/:eventId', lazy: () => import('../features/invitations/pages/InvitationPage').then((m) => ({ Component: m.InvitationPage })) },
  {
    element: <GuestRoute />,
    children: [
      { path: '/login', lazy: () => import('../features/auth/pages/LoginPage').then((m) => ({ Component: m.LoginPage })) },
      { path: '/register', lazy: () => import('../features/auth/pages/RegisterPage').then((m) => ({ Component: m.RegisterPage })) },
      { path: '/forgot-password', lazy: () => import('../features/auth/pages/ForgotPasswordPage').then((m) => ({ Component: m.ForgotPasswordPage })) },
    ],
  },
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/templates', lazy: () => import('../features/templates/pages/TemplateGalleryPage').then((m) => ({ Component: m.TemplateGalleryPage })) },
      { path: '/services', lazy: () => import('../features/services/pages/ServicesPage').then((m) => ({ Component: m.ServicesPage })) },
      { path: '/services/:providerId', lazy: () => import('../features/services/pages/ProviderDetailsPage').then((m) => ({ Component: m.ProviderDetailsPage })) },

      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardLayout />,
            children: [
              { index: true, lazy: () => import('../features/dashboard/pages/DashboardOverviewPage').then((m) => ({ Component: m.DashboardOverviewPage })) },
              { path: 'events', lazy: () => import('../features/events/pages/MyEventsPage').then((m) => ({ Component: m.MyEventsPage })) },
              { path: 'events/new', lazy: () => import('../features/events/pages/CreateEventPage').then((m) => ({ Component: m.CreateEventPage })) },
              { path: 'events/:id', lazy: () => import('../features/events/pages/EventDetailsPage').then((m) => ({ Component: m.EventDetailsPage })) },
              { path: 'events/:id/edit', lazy: () => import('../features/events/pages/EditEventPage').then((m) => ({ Component: m.EditEventPage })) },
              { path: 'events/:id/invitation', lazy: () => import('../features/templates/pages/InvitationEditorPage').then((m) => ({ Component: m.InvitationEditorPage })) },
              { path: 'templates', lazy: () => import('../features/templates/pages/TemplateGalleryPage').then((m) => ({ Component: m.TemplateGalleryPage })) },
              { path: 'planner', lazy: () => import('../features/planner/pages/PlannerPage').then((m) => ({ Component: m.PlannerPage })) },
              { path: 'budget', lazy: () => import('../features/budget/pages/BudgetPage').then((m) => ({ Component: m.BudgetPage })) },
              { path: 'guests', lazy: () => import('../features/guests/pages/GuestsPage').then((m) => ({ Component: m.GuestsPage })) },
              { path: 'memories', lazy: () => import('../features/memories/pages/MemoriesPage').then((m) => ({ Component: m.MemoriesPage })) },
              { path: 'bookings', lazy: () => import('../features/bookings/pages/MyBookingsPage').then((m) => ({ Component: m.MyBookingsPage })) },
              { path: 'bookings/:bookingId', lazy: () => import('../features/bookings/pages/BookingDetailsPage').then((m) => ({ Component: m.BookingDetailsPage })) },
              { path: 'bookings/:bookingId/edit', lazy: () => import('../features/bookings/pages/EditBookingPage').then((m) => ({ Component: m.EditBookingPage })) },
              { path: 'favorites', lazy: () => import('../features/favorites/pages/FavoritesPage').then((m) => ({ Component: m.FavoritesPage })) },
              { path: 'profile', lazy: () => import('../features/auth/pages/ProfilePage').then((m) => ({ Component: m.ProfilePage })) },
            ],
          },
          { path: '/services/:providerId/book', lazy: () => import('../features/bookings/pages/BookingRequestPage').then((m) => ({ Component: m.BookingRequestPage })) },
          // Old addresses keep working.
          { path: '/my-events/*', element: <Navigate to="/dashboard/events" replace /> },
          { path: '/profile', element: <Navigate to="/dashboard/profile" replace /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
