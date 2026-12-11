import { CalendarHeart, Heart, Settings, Ticket } from 'lucide-react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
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
import { GuestsPage } from '../features/guests/pages/GuestsPage'
import { InvitationPage } from '../features/invitations/pages/InvitationPage'
import { NotFoundPage } from '../features/misc/pages/NotFoundPage'

const router = createBrowserRouter([
  // Guest-only pages: signed-in users are redirected away.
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
      { path: '/guests', element: <GuestsPage /> },
      // Public feature routes (events, services, ...) are added here by their owners.

      // Signed-in area. Replace the placeholder elements below with the real feature pages.
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardLayout />,
            children: [
              { index: true, element: <DashboardOverviewPage /> },
              { path: 'events', element: <DashboardSectionPage title="My events" description="Plan and manage your celebrations." icon={CalendarHeart} feature="planner" /> },
              { path: 'bookings', element: <DashboardSectionPage title="My bookings" description="Track the vendors you have booked." icon={Ticket} feature="bookings" /> },
              { path: 'favorites', element: <DashboardSectionPage title="Favorites" description="Events and vendors you have saved." icon={Heart} feature="favorites" /> },
              { path: 'profile', element: <ProfilePage /> },
              { path: 'settings', element: <DashboardSectionPage title="Settings" description="Notification and account preferences." icon={Settings} feature="settings" /> },
            ],
          },
          { path: '/profile', element: <Navigate to="/dashboard/profile" replace /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/invitation/:eventId',
    element: <InvitationPage />,
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}