# Auth feature

Owns login, registration, password reset request, profile viewing/editing and the shared auth state.

- `pages/` — `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ProfilePage`
- `hooks/useAuth` — `{ user, status, login, register, logout, updateProfile }`; `useLogout()` logs out and returns home
- `context/auth-context.ts` + `src/providers/AuthProvider.tsx` — centralized state, restored on refresh
- `src/services/auth.service.ts` — **mock** backend (browser storage). Replace its function bodies with API calls; signatures stay the same
- `src/components/navigation/ProtectedRoute` / `GuestRoute` — route guards (layout routes or wrappers)

## Demo account
`demo@eventora.com` / `Eventora2027` (has sample dashboard data). The mock is **not** production security.
