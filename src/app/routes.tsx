import { Settings } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import { MainLayout } from '../components/layout/MainLayout'
import { GuestRoute } from '../components/navigation/GuestRoute'
import { ProtectedRoute } from '../components/navigation/ProtectedRoute'
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { ProfilePage } from '../features/auth/pages/ProfilePage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
import { DashboardOverviewPage } from '../features/dashboard/pages/DashboardOverviewPage'
import { DashboardSectionPage } from '../features/dashboard/pages/DashboardSectionPage'
import { HomePage } from '../features/home/pages/HomePage'
import { MyEventsPage } from '../features/events/pages/MyEventsPage'
import { CreateEventPage } from '../features/events/pages/CreateEventPage'
import { EditEventPage } from '../features/events/pages/EditEventPage'
import { EventDetailsPage } from '../features/events/pages/EventDetailsPage'
import { NotFoundPage } from '../features/misc/pages/NotFoundPage'
import { BookingDetailsPage } from '../features/bookings/pages/BookingDetailsPage'
import { BookingRequestPage } from '../features/bookings/pages/BookingRequestPage'
import { EditBookingPage } from '../features/bookings/pages/EditBookingPage'
import { MyBookingsPage } from '../features/bookings/pages/MyBookingsPage'
import { FavoritesPage } from '../features/favorites/pages/FavoritesPage'
import { ProviderDetailsPage } from '../features/services/pages/ProviderDetailsPage'
import { ServicesPage } from '../features/services/pages/ServicesPage'

export const routes: RouteObject[] = [

  {
    element: <GuestRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
    ],
  },
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/services', element: <ServicesPage /> },
      { path: '/services/:providerId', element: <ProviderDetailsPage /> },
  
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardLayout />,
            children: [
              { index: true, element: <DashboardOverviewPage /> },
              { path: 'events', element: <MyEventsPage /> },
              { path: 'bookings', element: <MyBookingsPage /> },
              { path: 'bookings/:bookingId', element: <BookingDetailsPage /> },
              { path: 'bookings/:bookingId/edit', element: <EditBookingPage /> },
              { path: 'favorites', element: <FavoritesPage /> },
              { path: 'profile', element: <ProfilePage /> },
              { path: 'settings', element: <DashboardSectionPage title="Settings" description="Notification and account preferences." icon={Settings} feature="settings" /> },
            ],
          },
          { path: '/services/:providerId/book', element: <BookingRequestPage /> },
          { path: '/my-events', element: <MyEventsPage /> },
          { path: '/my-events/new', element: <CreateEventPage /> },
          { path: '/my-events/:eventId', element: <EventDetailsPage /> },
          { path: '/my-events/:eventId/edit', element: <EditEventPage /> },
          { path: '/profile', element: <Navigate to="/dashboard/profile" replace /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
