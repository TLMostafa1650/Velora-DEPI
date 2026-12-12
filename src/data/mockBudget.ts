import type { Budget, Expense } from '../types/budget'

export const mockBudget: Budget = {
  id: 'budget-1',
  eventId: 'event-1',
  totalBudget: 100000,
  createdAt: '2026-12-11',
}

export const mockExpenses: Expense[] = [
  {
    id: 'expense-1',
    budgetId: 'budget-1',
    title: 'Wedding Hall',
    amount: 30000,
    category: 'Venue',
    date: '2027-01-10',
    isPaid: true,
  },
  {
    id: 'expense-2',
    budgetId: 'budget-1',
    title: 'Photography',
    amount: 10000,
    category: 'Photography',
    date: '2027-01-12',
    isPaid: false,
  },
  {
    id: 'expense-3',
    budgetId: 'budget-1',
    title: 'Decoration',
    amount: 15000,
    category: 'Decoration',
    date: '2027-01-15',
    isPaid: true,
  },
]