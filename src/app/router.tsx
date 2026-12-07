import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { MainLayout } from '../components/layout/MainLayout'
import { HomePage } from '../features/home/pages/HomePage'
import { MyEventsPage } from '../features/events/pages/MyEventsPage'
import { CreateEventPage } from '../features/events/pages/CreateEventPage'
import { EditEventPage } from '../features/events/pages/EditEventPage'
import { EventDetailsPage } from '../features/events/pages/EventDetailsPage'
import { NotFoundPage } from '../features/misc/pages/NotFoundPage'

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/my-events', element: <MyEventsPage /> },
            { path: '/my-events/new', element: <CreateEventPage /> },
      { path: '/my-events/:id/edit', element: <EditEventPage /> },
      { path: '/my-events/:id', element: <EventDetailsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
