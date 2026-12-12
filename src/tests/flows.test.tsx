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
  DEMO_ACCOUNT: { email: 'demo@velora.com', password: 'x' },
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
  email: 'demo@velora.com',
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
      'velora.mock.favorites.user-demo',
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
    expect(JSON.parse(window.localStorage.getItem('velora.mock.favorites.user-demo')!)).toHaveLength(1)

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
describe('Event planning tools', () => {
  const seedEvent = () =>
    window.localStorage.setItem(
      'velora:my-events',
      JSON.stringify([
        {
          id: 'ev-1', ownerId: 'local-user', title: 'Nour & Karim wedding', description: 'A day to remember', category: 'wedding',
          date: '2027-06-20', startTime: '18:00', endTime: '23:00', location: 'Alexandria', coverImage: '', maxGuests: 100,
          createdAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z',
        },
      ]),
    )

  it('opens the event details page from its link', async () => {
    seedEvent()
    renderApp('/dashboard/events/ev-1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Nour & Karim wedding' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Guests & invitation/ })).toHaveAttribute('href', '/dashboard/guests?eventId=ev-1')
  })

  it('asks the user to create an event first when there is none', async () => {
    renderApp('/dashboard/budget')
    expect(await screen.findByText('Create an event first')).toBeInTheDocument()
  })

  it('adds a task, completes it and updates progress', async () => {
    seedEvent()
    const user = userEvent.setup()
    renderApp('/dashboard/planner')
    await screen.findByText('No tasks yet')
    await user.click(screen.getByRole('button', { name: 'Add your first task' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Add task' }))
    expect(await screen.findByText('Enter a task title.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Task title'), 'Book photographer')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add task' }))
    expect(await screen.findByText('Book photographer')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Status of Book photographer'), 'Completed')
    expect(screen.getByRole('progressbar', { name: 'Task completion' })).toHaveAttribute('aria-valuenow', '100')
  })

  it('tracks expenses against the budget and warns when over it', async () => {
    seedEvent()
    const user = userEvent.setup()
    renderApp('/dashboard/budget')
    await screen.findByText('Set your budget')
    await user.click(screen.getByRole('button', { name: 'Set total budget' }))
    await user.type(screen.getByLabelText('Budget (EGP)'), '1000')
    await user.click(screen.getByRole('button', { name: 'Save budget' }))

    await user.click(await screen.findByRole('button', { name: 'Add your first expense' }))
    await user.type(screen.getByLabelText('Expense name'), 'Hall')
    await user.type(screen.getByLabelText('Amount (EGP)'), '1500')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add expense' }))
    expect(await screen.findByText('You are 500 EGP over your budget.')).toBeInTheDocument()
  })

  it('lets the host add a guest and a guest RSVP from the public link', async () => {
    seedEvent()
    const user = userEvent.setup()
    const first = renderApp('/dashboard/guests')
    await screen.findByText('No guests yet')
    await user.click(screen.getByRole('button', { name: 'Add your first guest' }))
    await user.type(screen.getByLabelText('Full name'), 'Mona Adel')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add guest' }))
    expect(await screen.findByText('Mona Adel')).toBeInTheDocument()
    first.unmount()

    // The guest opens the public invitation (no account needed) and accepts.
    session.user = null
    const second = renderApp('/invitation/ev-1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Nour & Karim wedding' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Yes, I’ll attend' }))
    expect(await screen.findByText('Please enter your name first.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Your name'), 'Mona Adel')
    await user.type(screen.getByLabelText(/A message for the hosts/), 'Cannot wait!')
    await user.click(screen.getByRole('button', { name: 'Yes, I’ll attend' }))
    expect(await screen.findByText('Thank you for confirming!')).toBeInTheDocument()
    second.unmount()

    // Back as the host: same guest updated, message in the guestbook.
    session.user = demoUser
    renderApp('/dashboard/guests')
    expect(await screen.findByText('Mona Adel')).toBeInTheDocument()
    expect(screen.getAllByText('Attending').length).toBeGreaterThan(0)
    expect(screen.getByRole('region', { name: 'Total guests' })).toHaveTextContent('1')
  })

  it('shows a friendly page for an unknown invitation', async () => {
    session.user = null
    renderApp('/invitation/nope')
    expect(await screen.findByText('Invitation not found')).toBeInTheDocument()
  })

  it('deletes an event together with its guests, tasks and memories', async () => {
    seedEvent()
    const { addGuest, listGuests } = await import('../features/guests/services/guests.service')
    const { deleteEvent } = await import('../features/events/services/myEvents.service')
    addGuest('ev-1', { name: 'A', email: '', phone: '', status: 'pending' })
    await deleteEvent('ev-1')
    expect(listGuests('ev-1')).toEqual([])
  })
})


describe('Templates and home', () => {
  const seedEvent = () =>
    window.localStorage.setItem(
      'velora:my-events',
      JSON.stringify([
        {
          id: 'ev-1', ownerId: 'local-user', title: 'Nour & Karim wedding', description: 'A day to remember', category: 'wedding',
          date: '2027-06-20', startTime: '18:00', endTime: '23:00', location: 'Alexandria', coverImage: '', maxGuests: 100,
          createdAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z',
        },
      ]),
    )

  it('shows the home page with its call to action and video', async () => {
    session.user = null
    const { container } = renderApp('/')
    expect(await screen.findByRole('heading', { level: 1, name: /Every great event starts with Velora/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Start planning free/ })).toHaveAttribute('href', '/register')
    expect(container.querySelector('video source[src="/videos/hero.mp4"]')).not.toBeNull()
  })

  it('keeps old /my-events addresses working', async () => {
    renderApp('/my-events')
    expect(await screen.findByRole('heading', { level: 1, name: 'My events' })).toBeInTheDocument()
  })

  it('lets visitors browse, filter and preview templates, then asks them to log in', async () => {
    session.user = null
    const user = userEvent.setup()
    renderApp('/templates')
    expect(await screen.findByRole('heading', { level: 1, name: 'Invitation templates' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(6)

    await user.click(screen.getByRole('button', { name: 'Wedding' }))
    expect(screen.getAllByRole('article')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Preview Classic wedding' }))
    const preview = await screen.findByRole('dialog', { name: 'Classic wedding preview' })
    await user.click(within(preview).getByRole('button', { name: 'Use this template' }))
    const login = await screen.findByRole('dialog', { name: 'Log in to customize' })
    expect(within(login).getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
  })

  it('walks from the gallery to the editor, updates the live preview, saves and shows it to guests', async () => {
    seedEvent()
    const user = userEvent.setup()
    const first = renderApp('/dashboard/templates')
    await screen.findByRole('heading', { level: 1, name: 'Invitation templates' })
    await user.click(screen.getByRole('button', { name: 'Use Classic wedding' }))
    const chooser = await screen.findByRole('dialog', { name: 'Which event is this for?' })
    await user.click(within(chooser).getByRole('button', { name: 'Continue to editor' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Customize your invitation' })).toBeInTheDocument()

    // Required names are checked before saving.
    await user.click(screen.getByRole('button', { name: 'Save design' }))
    expect((await screen.findAllByText('This is needed for the invitation.')).length).toBe(2)

    await user.type(screen.getByLabelText('Bride’s name'), 'Nour')
    await user.type(screen.getByLabelText('Groom’s name'), 'Karim')
    const preview = screen.getByRole('complementary', { name: 'Live preview' })
    expect(within(preview).getByText('Nour')).toBeInTheDocument()
    expect(within(preview).getByText('Unsaved changes')).toBeInTheDocument()

    // Switching templates keeps the venue the person already has.
    await user.click(screen.getByRole('radio', { name: 'Engagement rings' }))
    expect(screen.getByLabelText('Venue')).toHaveValue('Alexandria')
    expect(within(preview).getByText(/Nour/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Save design' }))
    expect(await screen.findByText('Your invitation design is saved.')).toBeInTheDocument()
    first.unmount()

    // A guest opens the public link and sees the chosen template.
    session.user = null
    renderApp('/invitation/ev-1')
    expect(await screen.findByText(/Please join us to celebrate the engagement of/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Yes, I’ll attend' })).toBeInTheDocument()
  })

  it('removes the design together with the event', async () => {
    seedEvent()
    const { saveDesign, getDesign } = await import('../features/templates/services/invitationDesign.service')
    const { sampleData } = await import('../features/templates/constants')
    const { deleteEvent } = await import('../features/events/services/myEvents.service')
    saveDesign('ev-1', 'wedding-classic', sampleData)
    await deleteEvent('ev-1')
    expect(getDesign('ev-1')).toBeUndefined()
  })
})
