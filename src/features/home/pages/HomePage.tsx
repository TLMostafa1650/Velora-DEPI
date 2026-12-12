import { Link } from "react-router-dom";
import { Button } from "../../../components/ui/Button";

export function HomePage() {
  return (
    <section className="rounded-3xl bg-slate-100 px-6 py-16 text-center sm:px-12">
      <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-slate-500">
        Plan it. Make it memorable.
      </p>
      <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
        Every great event starts with Velora.
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-slate-600">
        Discover event ideas, compare trusted services, and organize every
        detail in one place.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/events"><Button>Explore events</Button></Link>
        <Link to="/services"><Button variant="secondary">Browse services</Button></Link>
        <Link to="/templates"><Button variant="secondary">View templates</Button></Link>
        <Link to="/my-events">
          <Button>Explore events</Button>
        </Link>
        <Link to="/services">
          <Button variant="secondary">Browse services</Button>
        </Link>
      </div>
    </section>
  );
}
