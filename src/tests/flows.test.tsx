import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from './renderApp'

vi.mock('../lib/storage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/storage')>()),
  delay: () => Promise.resolve(),
}))

// A fake signed-in session, so tests do not depend on password hashing.
const session = vi.hoisted(() => ({ user: null as null | Record<string, unknown> }))
vi.mock('../services/auth.service', () => ({
  DEMO_USER_ID: 'user-demo',
  DEMO_ACCOUNT: { email: 'demo@eventora.com', password: 'x' },
  getSession: async () => session.user,
  login: vi.fn(),
  register: vi.fn(),
  logout: async () => {
    session.user = null
  },
  updateProfile: vi.fn(),
  requestPasswordReset: vi.fn(),
}))

const demoUser = {
  id: 'user-demo',
  fullName: 'Sara Hassan',
  email: 'demo@eventora.com',
  phone: '+20 100 123 4567',
  role: 'customer',
  createdAt: '2026-09-14T09:00:00.000Z',
}
const newUser = { ...demoUser, id: 'user-new', fullName: 'New Person', phone: undefined }

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 11, 10))
  session.user = demoUser
})
afterEach(() => vi.useRealTimers())

const cards = () => screen.getAllByRole('article')

describe('Services marketplace', () => {
  it('lists every provider and filters by category, search, price and rating', async () => {
    const user = userEvent.setup()
    renderApp('/services')

    expect(await screen.findByText('Showing 16 of 16 services')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Photography & Videography/ }))
    expect(await screen.findByText('Showing 3 of 16 services')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Photography & Videography' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Photography & Videography/ })).toHaveAttribute('aria-pressed', 'true')

    await user.type(screen.getByLabelText('Search'), 'photographer')
    await waitFor(() => expect(screen.getByText('Showing 2 of 16 services')).toBeInTheDocument())

    await user.type(screen.getByLabelText('Max price (EGP)'), '6000')
    await waitFor(() => expect(screen.getByText('Showing 1 of 16 services')).toBeInTheDocument())
    expect(within(cards()[0]).getByRole('link', { name: 'Frame & Fable' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByText('Showing 16 of 16 services')).toBeInTheDocument()
    expect(screen.getByLabelText('Search')).toHaveValue('')
  })

  it('shows an empty state with a way back when nothing matches', async () => {
    const user = userEvent.setup()
    renderApp('/services?q=zzzz')
    expect(await screen.findByText('No services match your search')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])
    expect(await screen.findByText('Showing 16 of 16 services')).toBeInTheDocument()
  })

  it('reads filters from the address', async () => {
    renderApp('/services?category=makeup&sort=price-asc')
    expect(await screen.findByText('Showing 3 of 16 services')).toBeInTheDocument()
    const names = cards().map((card) => within(card).getAllByRole('link')[0].textContent)
    expect(names).toEqual(['Glow by Dina', 'Yasmin Rose Makeup Studio', 'Noor Beauty Atelier'])
  })

  it('sorts by price', async () => {
    const user = userEvent.setup()
    renderApp('/services?category=venue')
    await screen.findByText('Showing 4 of 16 services')
    await user.selectOptions(screen.getByLabelText('Sort by'), 'price-desc')
    await waitFor(() => expect(within(cards()[0]).getAllByRole('link')[0]).toHaveTextContent('The Palm Atrium'))
  })
})

describe('Provider details', () => {
  it('shows the profile, packages, reviews and booking links', async () => {
    renderApp('/services/golden-hour-studio')
    expect(await screen.findByRole('heading', { level: 1, name: 'Golden Hour Studio' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Packages' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Reviews' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Request booking' })).toHaveAttribute('href', '/services/golden-hour-studio/book')
    expect(screen.getByRole('link', { name: 'Request Signature Coverage from Golden Hour Studio' })).toHaveAttribute(
      'href',
      '/services/golden-hour-studio/book?package=gh-signature',
    )
    expect(screen.getByRole('heading', { name: 'More in Photography & Videography' })).toBeInTheDocument()
  })

  it('handles an unknown provider', async () => {
    renderApp('/services/does-not-exist')
    expect(await screen.findByText('We could not find this provider')).toBeInTheDocument()
  })
})

describe('Favorites', () => {
  it('sends guests to log in when they tap the heart', async () => {
    session.user = null
    const user = userEvent.setup()
    const { router } = renderApp('/services')
    await screen.findByText('Showing 16 of 16 services')
    await user.click(screen.getByRole('button', { name: 'Save Pearl Bay Grand Hall to favorites' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })

  it('saves, lists and removes favorites', async () => {
    const user = userEvent.setup()
    renderApp('/services?category=venue')
    await screen.findByText('Showing 4 of 16 services')

    const heart = await screen.findByRole('button', { name: 'Save Jasmine Courtyard to favorites' })
    await user.click(heart)
    expect(await screen.findByRole('button', { name: 'Remove Jasmine Courtyard from favorites' })).toHaveAttribute('aria-pressed', 'true')

    // "Saved only" narrows the list.
    await user.click(screen.getByRole('button', { name: 'Saved only' }))
    await waitFor(() => expect(screen.getByText('Showing 1 of 16 services')).toBeInTheDocument())
  })

  it('shows saved providers on the favorites page and lets the user remove them', async () => {
    window.localStorage.setItem(
      'eventora.mock.favorites.user-demo',
      JSON.stringify([
        { providerId: 'glow-by-dina', savedAt: '2026-12-02T10:00:00.000Z' },
        { providerId: 'petal-and-pearl', savedAt: '2026-12-01T10:00:00.000Z' },
      ]),
    )
    const user = userEvent.setup()
    renderApp('/dashboard/favorites')
    expect(await screen.findByText('2 saved providers')).toBeInTheDocument()
    expect(cards().map((card) => within(card).getAllByRole('link')[0].textContent)).toEqual(['Glow by Dina', 'Petal & Pearl Florals'])

    await user.click(screen.getByRole('button', { name: 'Remove Glow by Dina from favorites' }))
    expect(await screen.findByText('1 saved provider')).toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem('eventora.mock.favorites.user-demo')!)).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Remove Petal & Pearl Florals from favorites' }))
    expect(await screen.findByText('No favorites yet')).toBeInTheDocument()
  })
})

describe('Booking flow', () => {
  it('requires login to open the booking form', async () => {
    session.user = null
    const { router } = renderApp('/services/golden-hour-studio/book')
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })

  it('validates, sends a request, then edits and cancels it', async () => {
    session.user = newUser
    const user = userEvent.setup()
    const { router } = renderApp('/services/golden-hour-studio/book?package=gh-essential')

    expect(await screen.findByRole('heading', { level: 1, name: 'Request a booking' })).toBeInTheDocument()
    expect(screen.getByLabelText(/^Package/)).toHaveValue('gh-essential')
    expect(within(screen.getByLabelText('Request summary')).getByText('Estimated total')).toBeInTheDocument()

    // Empty form: errors, and nothing is sent.
    await user.click(screen.getByRole('button', { name: 'Send booking request' }))
    expect(await screen.findByText('Choose the type of event.')).toBeInTheDocument()
    expect(screen.getByText('Choose the date of your event.')).toBeInTheDocument()
    expect(screen.getByText('Enter the number of guests.')).toBeInTheDocument()
    expect(screen.getByText('Enter a phone number so the provider can reach you.')).toBeInTheDocument()

    // A date the provider already has taken.
    await user.selectOptions(screen.getByLabelText('Type of event'), 'wedding')
    await user.type(screen.getByLabelText('Event date'), '2027-06-11')
    expect(await screen.findByText(/not available on that date/)).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Event date'))
    await user.type(screen.getByLabelText('Event date'), '2027-04-10')
    await user.type(screen.getByLabelText('Expected guests'), '150')
    await user.type(screen.getByLabelText('Phone number'), '+20 111 222 3333')
    await user.type(screen.getByLabelText(/Message to the provider/), 'Outdoor ceremony at 5pm')
    await user.click(screen.getByRole('button', { name: 'Send booking request' }))

    // Lands on the new booking with a confirmation.
    expect(await screen.findByRole('heading', { level: 1, name: 'Golden Hour Studio' })).toBeInTheDocument()
    expect(screen.getByText(/Your request was sent to Golden Hour Studio/)).toBeInTheDocument()
    expect(screen.getByText('Pending')).toBeInTheDocument()
    expect(screen.getByText('Outdoor ceremony at 5pm')).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/dashboard\/bookings\/bk-/)
    // The message is shown once only.
    await waitFor(() => expect(router.state.location.state).toBeNull())

    // It appears in the list.
    await user.click(screen.getByRole('link', { name: 'Back to my bookings' }))
    expect(await screen.findByText('Showing 1 of 1 booking')).toBeInTheDocument()

    // Edit it.
    await user.click(screen.getByRole('link', { name: 'Edit request' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Edit your request' })).toBeInTheDocument()
    expect(screen.getByLabelText('Expected guests')).toHaveValue(150)
    await user.clear(screen.getByLabelText('Expected guests'))
    await user.type(screen.getByLabelText('Expected guests'), '90')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Your changes were saved.')).toBeInTheDocument()
    expect(screen.getByText('90')).toBeInTheDocument()

    // Cancel it from the details page.
    await user.click(screen.getByRole('button', { name: 'Cancel booking' }))
    const dialog = await screen.findByRole('dialog', { name: 'Cancel this booking?' })
    await user.click(within(dialog).getByRole('button', { name: 'Yes, cancel booking' }))
    expect(await screen.findByText(/was cancelled\./)).toBeInTheDocument()
    expect(screen.getByText('Cancelled', { selector: 'span' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Edit request' })).not.toBeInTheDocument()
  })

  it('stops a venue request that is larger than the capacity', async () => {
    session.user = newUser
    const user = userEvent.setup()
    renderApp('/services/lighthouse-terrace/book')
    await screen.findByRole('heading', { level: 1, name: 'Request a booking' })
    await user.type(screen.getByLabelText('Expected guests'), '500')
    await user.tab()
    expect((await screen.findAllByText('This venue hosts up to 120 guests.')).length).toBeGreaterThan(0)
  })

  it('links a request to one of the customer’s events and fills in its details', async () => {
    session.user = newUser
    window.localStorage.setItem(
      'velora:my-events',
      JSON.stringify([
        {
          id: 'ev-1', ownerId: 'local-user', title: 'Karim’s 30th', description: '', category: 'birthday',
          date: '2027-05-05', startTime: '18:00', endTime: '23:00', location: 'Smouha', coverImage: '', maxGuests: 60,
          createdAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z',
        },
      ]),
    )
    const user = userEvent.setup()
    renderApp('/services/nile-pulse-entertainment/book')
    await screen.findByRole('heading', { level: 1, name: 'Request a booking' })
    await user.selectOptions(screen.getByLabelText(/Link to one of your events/), 'ev-1')
    expect(screen.getByLabelText('Type of event')).toHaveValue('birthday')
    expect(screen.getByLabelText('Event date')).toHaveValue('2027-05-05')
    expect(screen.getByLabelText('Expected guests')).toHaveValue(60)
  })

  it('shows the seeded demo bookings, filters them and cancels from the list', async () => {
    const user = userEvent.setup()
    renderApp('/dashboard/bookings')
    expect(await screen.findByText('Showing 4 of 4 bookings')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Cancelled/ }))
    expect(await screen.findByText('Showing 1 of 4 bookings')).toBeInTheDocument()
    expect(screen.getByText('Yasmin Rose Makeup Studio')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Cancel booking with/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Pending/ }))
    expect(await screen.findByText('Showing 1 of 4 bookings')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel booking with The Palm Atrium' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Yes, cancel booking' }))
    expect(await screen.findByText('Your booking with The Palm Atrium was cancelled.')).toBeInTheDocument()
    expect(screen.getByText('Showing 0 of 4 bookings')).toBeInTheDocument()
    expect(screen.getByText('No pending bookings')).toBeInTheDocument()
  })

  it('does not show another customer’s booking', async () => {
    session.user = newUser
    renderApp('/dashboard/bookings/bk-1')
    expect(await screen.findByText('We could not find this booking')).toBeInTheDocument()
  })

  it('updates the dashboard overview from real bookings', async () => {
    renderApp('/dashboard')
    // Demo data: 3 open bookings (one cancelled), 1 awaiting confirmation.
    expect(await screen.findByText('1 awaiting confirmation')).toBeInTheDocument()
    const card = screen.getByRole('region', { name: 'My bookings' })
    expect(within(card).getByText('3')).toBeInTheDocument()
  })
})
