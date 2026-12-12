import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="py-24 text-center">
      <p className="text-sm font-semibold text-muted-dark">404</p>
      <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
      <Link className="mt-5 inline-block underline" to="/">Back to home</Link>
    </section>
  )
}
