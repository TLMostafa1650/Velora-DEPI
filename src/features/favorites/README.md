# Favorites feature

Saved service providers, per signed-in user.

- `src/providers/FavoritesProvider.tsx` + `hooks/useFavorites` — one shared list, so every heart button stays in sync. Updates the UI first and undoes the change if saving fails. Reloads when another tab changes the list.
- `components/FavoriteButton` — heart toggle (`icon` for cards, `labeled` for pages). Guests are sent to `/login` and returned to the same page.
- `pages/FavoritesPage` — `/dashboard/favorites`, newest saved first.
- `src/services/favorites.service.ts` — **mock** (localStorage, key `eventora.mock.favorites.<userId>`). Replace the bodies with API calls.
