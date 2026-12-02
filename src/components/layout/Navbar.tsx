import { Link } from 'react-router-dom'

export function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-xl font-bold text-slate-900">Eventora</Link>
        <div className="flex gap-5 text-sm text-slate-600">
          <Link to="/events">Explore events</Link>
          <Link to="/services">Services</Link>
          <Link to="/my-events">My events</Link>
        </div>
      </nav>
    </header>
  )
}
