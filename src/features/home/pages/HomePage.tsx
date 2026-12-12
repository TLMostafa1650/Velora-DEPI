import {
  ArrowRight,
  CalendarHeart,
  ChevronDown,
  Heart,
  Images,
  LayoutTemplate,
  ListChecks,
  MailCheck,
  Sparkles,
  Store,
  Ticket,
  Users,
  Wallet,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Ornament } from '../../../components/ui/Ornament'
import { APP_NAME } from '../../../lib/constants'
import { useAuth } from '../../auth/hooks/useAuth'
import { CATEGORY_META } from '../../services/utils/categories'
import { TemplateStage } from '../../templates/components/TemplateStage'
import { sampleData } from '../../templates/constants'
import { templates } from '../../templates/registry'
import { HeroVideo } from '../components/HeroVideo'
import { Reveal } from '../components/Reveal'

const FEATURES = [
  { icon: CalendarHeart, title: 'Plan every event', text: 'Weddings, birthdays, graduations and more, with dates, places, a countdown and a day-of timeline.' },
  { icon: LayoutTemplate, title: 'Beautiful invitations', text: 'Pick a template, personalize it and see it update live, then share it with one link.' },
  { icon: Users, title: 'Guests and RSVPs', text: 'Keep your guest list, send personal invitation links and watch the replies come in.' },
  { icon: Wallet, title: 'Budget under control', text: 'Set a budget, log every expense and see exactly where the money goes.' },
  { icon: ListChecks, title: 'Never miss a task', text: 'Break the big day into tasks with due dates, priorities and progress.' },
  { icon: Store, title: 'Trusted services', text: 'Compare venues, photographers, florists, DJs and makeup artists in one marketplace.' },
  { icon: Ticket, title: 'Easy bookings', text: 'Send booking requests, follow their status and manage them from your dashboard.' },
  { icon: Images, title: 'Memories to keep', text: 'Collect photos and heartfelt guest messages so the day lives on.' },
] as const

const STEPS = [
  { icon: CalendarHeart, title: 'Create your event', text: 'Choose a category, set the date and place.' },
  { icon: LayoutTemplate, title: 'Design the invitation', text: 'Pick a template and make it yours.' },
  { icon: MailCheck, title: 'Invite your guests', text: 'Share a link and track every RSVP.' },
  { icon: Heart, title: 'Book and celebrate', text: 'Hire services, stay on budget, enjoy the day.' },
] as const

function HeroLink({ to, variant, children }: { to: string; variant: 'light' | 'glass'; children: ReactNode }) {
  return (
    <Link to={to} className={buttonStyles({ variant, size: 'lg' })}>
      {/* Shine sweep on hover */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover/btn:translate-x-[400%]" />
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </Link>
  )
}

export function HomePage() {
  const { user } = useAuth()
  const showcase = [templates[0], templates[2], templates[5]]

  return (
    <>
      {/* Hero with looping video */}
      <section aria-labelledby="home-title" className="relative isolate flex min-h-[calc(100vh-4.5rem)] items-center justify-center overflow-hidden text-center text-ivory on-dark">
        <HeroVideo />
        <div className="relative mx-auto max-w-4xl px-4 py-24 sm:px-6">
          <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.3em] backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            Plan it. Make it memorable.
          </p>
          <h1 id="home-title" className="animate-fade-up mt-6 font-display text-5xl font-semibold leading-[1.05] sm:text-7xl" style={{ animationDelay: '120ms' }}>
            Every great event starts with{' '}
            <span className="animate-gradient-x bg-gradient-to-r from-gold via-champagne-light to-[#e9a3b4] bg-[length:200%_auto] bg-clip-text text-transparent">{APP_NAME}</span>
          </h1>
          <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ivory/85" style={{ animationDelay: '240ms' }}>
            Design the invitation, manage the guest list, keep the budget in check and book trusted services, all in one elegant place.
          </p>
          <div className="animate-fade-up mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: '360ms' }}>
            <HeroLink to={user ? '/dashboard/events/new' : '/register'} variant="light">
              {user ? 'Plan a new event' : 'Start planning free'}
              <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover/btn:translate-x-1" aria-hidden="true" />
            </HeroLink>
            <HeroLink to="/templates" variant="glass">Browse templates</HeroLink>
            <HeroLink to="/services" variant="glass">Find services</HeroLink>
          </div>
          <dl className="animate-fade-up mx-auto mt-14 grid max-w-xl grid-cols-3 gap-4 text-center" style={{ animationDelay: '480ms' }}>
            {[
              [String(templates.length), 'invitation templates'],
              [String(Object.keys(CATEGORY_META).length), 'service categories'],
              ['1', 'place for everything'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-4xl font-semibold text-gold">{value}</dd>
                <dd className="mt-1 text-xs uppercase tracking-widest text-ivory/70">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <a href="#features" aria-label="Scroll to features" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-ivory/70 transition-colors hover:text-gold sm:block">
          <ChevronDown className="h-7 w-7 animate-scroll-cue" aria-hidden="true" />
        </a>
      </section>

      {/* Features */}
      <section id="features" aria-labelledby="features-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Ornament className="mb-4 justify-center" />
          <h2 id="features-title" className="font-display text-4xl font-semibold text-ink">Everything your event needs</h2>
          <p className="mt-3 text-muted-dark">From the first idea to the last photo, {APP_NAME} keeps every detail together.</p>
        </Reveal>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }, index) => (
            <li key={title}>
              <Reveal delay={(index % 4) * 80} className="h-full">
                <article className="group h-full rounded-3xl border border-champagne bg-white p-6 shadow-soft transition duration-300 hover:border-burgundy/40 hover:shadow-lift motion-safe:hover:-translate-y-1.5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-burgundy-tint text-burgundy transition duration-300 group-hover:bg-burgundy group-hover:text-white motion-safe:group-hover:rotate-6 motion-safe:group-hover:scale-110">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-dark">{text}</p>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works */}
      <section aria-labelledby="steps-title" className="bg-forest py-20 text-ivory on-dark">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 id="steps-title" className="font-display text-4xl font-semibold">From idea to celebration in four steps</h2>
          </Reveal>
          <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, index) => (
              <li key={title}>
                <Reveal delay={index * 120} className="text-center">
                  <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/60 bg-forest-dark text-gold transition duration-300 motion-safe:hover:scale-110 motion-safe:hover:rotate-6">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                    <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-xs font-bold text-forest-dark">{index + 1}</span>
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-sm text-ivory/75">{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Template showcase */}
      <section aria-labelledby="templates-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id="templates-title" className="font-display text-4xl font-semibold text-ink">Invitations your guests will remember</h2>
          <p className="mt-3 text-muted-dark">Pick a design, add your details and share. Here is a taste.</p>
        </Reveal>
        <ul className="mt-12 grid items-start gap-8 md:grid-cols-3">
          {showcase.map((template, index) => (
            <li key={template.id}>
              <Reveal delay={index * 120}>
                <Link
                  to="/templates"
                  aria-label={`See ${template.name} and more templates`}
                  className="group block rounded-3xl bg-champagne-light px-4 py-8 shadow-soft transition duration-500 hover:shadow-lift motion-safe:hover:-translate-y-2 motion-safe:hover:rotate-[-1deg]"
                >
                  <div aria-hidden="true" className={`pointer-events-none ${index === 1 ? 'motion-safe:animate-float' : ''}`}>
                    <TemplateStage template={template} data={{ ...sampleData, color: template.defaultColor }} scale={0.95} />
                  </div>
                  <p className="mt-5 text-center text-sm font-semibold text-burgundy">{template.name}</p>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
        <Reveal className="mt-10 text-center">
          <Link to="/templates" className={buttonStyles({ size: 'lg' })}>
            See all templates
            <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover/btn:translate-x-1" aria-hidden="true" />
          </Link>
        </Reveal>
      </section>

      {/* Service categories */}
      <section aria-labelledby="services-title" className="bg-champagne-light py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 id="services-title" className="font-display text-4xl font-semibold text-ink">Trusted services for every detail</h2>
            <p className="mt-3 text-muted-dark">Compare providers, save your favorites and request bookings in a few clicks.</p>
          </Reveal>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {Object.entries(CATEGORY_META).map(([id, meta], index) => {
              const Icon = meta.icon
              return (
                <li key={id}>
                  <Reveal delay={index * 80} className="h-full">
                    <Link
                      to={`/services?category=${id}`}
                      className="group flex h-full flex-col items-center rounded-3xl border border-champagne bg-white p-6 text-center shadow-soft transition duration-300 hover:border-burgundy/40 hover:shadow-lift motion-safe:hover:-translate-y-1.5"
                    >
                      <span className={`flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${meta.surface} transition duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-6`}>
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 font-display text-lg font-semibold text-ink">{meta.label}</h3>
                      <p className="mt-1.5 text-sm text-muted-dark">{meta.description}</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-burgundy">
                        Explore <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </Link>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* Final call to action */}
      <section aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-forest-dark py-20 text-center text-ivory on-dark">
        <div aria-hidden="true" className="absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-burgundy/40 blur-3xl motion-safe:animate-float" />
        <div aria-hidden="true" className="absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-gold/25 blur-3xl motion-safe:animate-float [animation-delay:2s]" />
        <Reveal className="relative mx-auto max-w-2xl px-4">
          <h2 id="cta-title" className="font-display text-4xl font-semibold sm:text-5xl">Ready to plan something unforgettable?</h2>
          <p className="mt-4 text-ivory/80">Create your first event in a minute. It is free to start.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <HeroLink to={user ? '/dashboard' : '/register'} variant="light">
              {user ? 'Go to my dashboard' : 'Create my account'}
              <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover/btn:translate-x-1" aria-hidden="true" />
            </HeroLink>
            {!user && <HeroLink to="/login" variant="glass">I already have an account</HeroLink>}
          </div>
        </Reveal>
      </section>
    </>
  )
}
