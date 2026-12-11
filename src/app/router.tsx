import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { MainLayout } from '../components/layout/MainLayout'
import { HomePage } from '../features/home/pages/HomePage'
import { GuestsPage } from '../features/guests/pages/GuestsPage'
import { InvitationPage } from '../features/invitations/pages/InvitationPage'
import { NotFoundPage } from '../features/misc/pages/NotFoundPage'

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/guests', element: <GuestsPage /> },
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