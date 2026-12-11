import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '../app/routes'
import { AuthProvider } from '../providers/AuthProvider'
import { FavoritesProvider } from '../providers/FavoritesProvider'

/** Renders the whole app (real routes and providers) at the given address. */
export function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const view = render(
    <AuthProvider>
      <FavoritesProvider>
        <RouterProvider router={router} />
      </FavoritesProvider>
    </AuthProvider>,
  )
  return { router, ...view }
}
