# Services feature

Owns the service marketplace: categories, search and filters, and provider details/profiles.

- `pages/ServicesPage` — `/services`. Category chips (with live counts), search, location, price range, rating, sort and "saved only". Filters live in the address (`?category=venue&min=5000&sort=rating`), so a filtered list can be shared and survives refresh.
- `pages/ProviderDetailsPage` — `/services/:providerId`. Profile, services, highlights, packages, reviews, sticky booking card, related providers.
- `utils/categories.ts` — the five categories (Venues & Halls, Photography & Videography, Decorations & Flowers, DJs & Entertainment, Makeup Artists). Add a category here and in `ProviderCategory` (`src/types/provider.ts`).
- `utils/providerFilters.ts` — pure filter/sort/parse functions (unit tested).
- `src/services/providers.service.ts` + `src/data/providers.ts` — **mock** data (all fictional). Replace the function bodies with API calls; signatures stay the same.

Providers without a photo get a branded placeholder. Set `image` to a URL to show a real one.
