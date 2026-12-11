import { AuthProvider } from '../providers/AuthProvider'
import { FavoritesProvider } from '../providers/FavoritesProvider'
import { AppRouter } from './router'

export default function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <AppRouter />
      </FavoritesProvider>
    </AuthProvider>
  )
}
