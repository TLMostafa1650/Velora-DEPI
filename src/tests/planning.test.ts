import { describe, expect, it } from 'vitest'
import { summarizeBudget, addExpense, listExpenses, setTotalBudget, getTotalBudget, deleteBudgetForEvent, toggleExpensePaid } from '../features/budget/services/budget.service'
import { addGuest, findDuplicate, getGuestStats, invitationUrl, listGuests, setGuestStatus, submitRsvp, updateGuest } from '../features/guests/services/guests.service'
import { addGuestMessage, addMemory, deleteMemoriesForEvent, listGuestMessages, listMemories } from '../features/memories/services/memories.service'
import { addTask, deleteTask, listTasks, setTaskStatus } from '../features/planner/services/tasks.service'

const guest = { name: 'Mona Adel', email: '', phone: '', status: 'pending' as const }

describe('guests service', () => {
  it('adds, edits and removes guests per event', () => {
    const created = addGuest('e1', guest)
    addGuest('e2', { ...guest, name: 'Other event' })
    expect(listGuests('e1')).toHaveLength(1)

    updateGuest(created.id, { ...guest, name: 'Mona A.', status: 'accepted' })
    expect(listGuests('e1')[0]).toMatchObject({ name: 'Mona A.', status: 'accepted' })
    expect(listGuests('e1')[0].respondedAt).toBeTruthy()
  })

  it('detects duplicate names regardless of case and spacing', () => {
    const created = addGuest('e1', guest)
    expect(findDuplicate('e1', '  mona   ADEL ')).toBeDefined()
    expect(findDuplicate('e1', 'mona adel', created.id)).toBeUndefined()
  })

  it('updates an earlier RSVP instead of duplicating it', () => {
    submitRsvp('e1', 'Omar', 'accepted')
    submitRsvp('e1', ' omar ', 'declined')
    const all = listGuests('e1')
    expect(all).toHaveLength(1)
    expect(all[0]).toMatchObject({ status: 'declined', source: 'rsvp' })
  })

  it('applies an RSVP to the guest named in a personal link', () => {
    const created = addGuest('e1', guest)
    submitRsvp('e1', 'Mona Adel', 'accepted', created.id)
    expect(listGuests('e1')).toHaveLength(1)
    expect(listGuests('e1')[0].status).toBe('accepted')
  })

  it('rejects an RSVP without a name', () => {
    expect(() => submitRsvp('e1', '   ', 'accepted')).toThrow()
  })

  it('computes statistics', () => {
    const a = addGuest('e1', { ...guest, name: 'A' })
    const b = addGuest('e1', { ...guest, name: 'B' })
    addGuest('e1', { ...guest, name: 'C' })
    setGuestStatus(a.id, 'accepted')
    setGuestStatus(b.id, 'declined')
    expect(getGuestStats(listGuests('e1'))).toMatchObject({ total: 3, accepted: 1, declined: 1, pending: 1, responded: 2 })
    expect(getGuestStats([]).responseRate).toBe(0)
  })

  it('imports RSVPs saved by the first version once', () => {
    window.localStorage.setItem(
      'velora-rsvp-responses',
      JSON.stringify([{ id: 'r1', eventId: 'e1', name: 'Old Guest', status: 'Confirmed', submittedAt: '2026-12-01T10:00:00.000Z' }]),
    )
    expect(listGuests('e1')).toMatchObject([{ id: 'r1', name: 'Old Guest', status: 'accepted' }])
    expect(window.localStorage.getItem('velora-rsvp-responses')).toBeNull()
  })

  it('ignores damaged storage', () => {
    window.localStorage.setItem('velora:guests', '{not json')
    expect(listGuests('e1')).toEqual([])
    window.localStorage.setItem('velora:guests', JSON.stringify([{ id: 1 }, null]))
    expect(listGuests('e1')).toEqual([])
  })

  it('builds a shareable invitation link', () => {
    expect(invitationUrl('abc', 'g1')).toMatch(/\/invitation\/abc\?guest=g1$/)
  })
})

describe('budget service', () => {
  it('stores a total per event and tracks expenses', () => {
    setTotalBudget('e1', 50000)
    expect(getTotalBudget('e1')).toBe(50000)
    expect(getTotalBudget('e2')).toBe(0)

    const expense = addExpense('e1', { title: 'Hall', amount: 20000, category: 'Venue', date: '2027-01-10' })
    expect(expense.isPaid).toBe(false)
    expect(toggleExpensePaid(expense.id).isPaid).toBe(true)
    expect(listExpenses('e2')).toEqual([])

    deleteBudgetForEvent('e1')
    expect(listExpenses('e1')).toEqual([])
    expect(getTotalBudget('e1')).toBe(0)
  })

  it('summarizes totals, categories and overspending', () => {
    const rows = [
      { id: '1', budgetId: 'b', title: 'Hall', amount: 600, category: 'Venue', date: '2027-01-01', isPaid: true },
      { id: '2', budgetId: 'b', title: 'Photos', amount: 300, category: 'Photography', date: '2027-01-02', isPaid: false },
    ]
    const ok = summarizeBudget(1000, rows)
    expect(ok).toMatchObject({ spent: 900, paid: 600, unpaid: 300, remaining: 100, overBudget: false })
    expect(ok.byCategory[0]).toMatchObject({ name: 'Venue', total: 600 })
    expect(summarizeBudget(800, rows)).toMatchObject({ remaining: -100, overBudget: true })
    expect(summarizeBudget(0, [])).toMatchObject({ usedPercent: 0, overBudget: false })
  })
})

describe('tasks service', () => {
  it('adds, sorts by due date, updates status and deletes', () => {
    addTask('e1', { title: 'Later', description: '', dueDate: '2027-03-01', priority: 'Low' })
    const first = addTask('e1', { title: 'Soon', description: '', dueDate: '2027-01-01', priority: 'High' })
    expect(listTasks('e1').map((t) => t.title)).toEqual(['Soon', 'Later'])
    expect(setTaskStatus(first.id, 'Completed').status).toBe('Completed')
    deleteTask(first.id)
    expect(listTasks('e1')).toHaveLength(1)
  })
})

describe('memories service', () => {
  it('keeps memories and guest messages per event and clears them together', () => {
    addMemory('e1', { title: 'Cake', description: '', imageUrl: '', date: '2027-01-02' })
    addGuestMessage('e1', ' Sara ', ' Congrats! ')
    expect(listMemories('e1')).toHaveLength(1)
    expect(listGuestMessages('e1')[0]).toMatchObject({ guestName: 'Sara', message: 'Congrats!' })
    expect(listMemories('e2')).toEqual([])
    deleteMemoriesForEvent('e1')
    expect(listMemories('e1')).toEqual([])
    expect(listGuestMessages('e1')).toEqual([])
  })
})
