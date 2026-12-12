import { createEventStore, isRecord } from '../../../lib/eventStore'
import { writeJSON } from '../../../lib/storage'
import type { Expense } from '../../../types/budget'

export const EXPENSE_CATEGORIES = [
  'Venue',
  'Photography',
  'Decoration',
  'Entertainment',
  'Makeup',
  'Catering',
  'Other',
] as const

type ExpenseRecord = Expense & { eventId: string }

function isExpense(value: unknown): value is ExpenseRecord {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.eventId === 'string' &&
    typeof value.title === 'string' &&
    typeof value.amount === 'number' &&
    typeof value.category === 'string' &&
    typeof value.date === 'string' &&
    typeof value.isPaid === 'boolean'
  )
}

const store = createEventStore<ExpenseRecord>('velora:expenses', isExpense)
const TOTALS_KEY = 'velora:budget-totals'

function readTotals(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(TOTALS_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    if (!isRecord(parsed)) return {}
    return Object.fromEntries(
      Object.entries(parsed).filter((entry): entry is [string, number] => typeof entry[1] === 'number'),
    )
  } catch {
    return {}
  }
}

export const getTotalBudget = (eventId: string): number => readTotals()[eventId] ?? 0

export function setTotalBudget(eventId: string, amount: number): void {
  writeJSON(TOTALS_KEY, { ...readTotals(), [eventId]: Math.max(0, amount) })
}

export type ExpenseInput = Pick<Expense, 'title' | 'amount' | 'category' | 'date'>

export const listExpenses = (eventId: string): ExpenseRecord[] =>
  store.list(eventId).sort((a, b) => b.date.localeCompare(a.date))

export function addExpense(eventId: string, input: ExpenseInput): ExpenseRecord {
  const expense: ExpenseRecord = {
    id: store.newId('expense'),
    eventId,
    budgetId: eventId,
    title: input.title.trim(),
    amount: input.amount,
    category: input.category,
    date: input.date,
    isPaid: false,
  }
  store.add(expense)
  return expense
}

export const updateExpense = (id: string, input: ExpenseInput) =>
  store.update(id, (expense) => ({ ...expense, ...input, title: input.title.trim() }))

export const toggleExpensePaid = (id: string) => store.update(id, (expense) => ({ ...expense, isPaid: !expense.isPaid }))
export const deleteExpense = (id: string) => store.remove(id)

export function deleteBudgetForEvent(eventId: string): void {
  store.removeForEvent(eventId)
  const totals = readTotals()
  delete totals[eventId]
  writeJSON(TOTALS_KEY, totals)
}

export interface BudgetSummary {
  total: number
  spent: number
  paid: number
  unpaid: number
  remaining: number
  usedPercent: number
  overBudget: boolean
  byCategory: { name: string; total: number; percent: number }[]
}

export function summarizeBudget(total: number, expenses: Expense[]): BudgetSummary {
  const spent = expenses.reduce((sum, e) => sum + e.amount, 0)
  const paid = expenses.filter((e) => e.isPaid).reduce((sum, e) => sum + e.amount, 0)
  const totals = new Map<string, number>()
  for (const e of expenses) totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount)
  return {
    total,
    spent,
    paid,
    unpaid: spent - paid,
    remaining: total - spent,
    usedPercent: total > 0 ? (spent / total) * 100 : 0,
    overBudget: total > 0 ? spent > total : spent > 0,
    byCategory: [...totals.entries()]
      .map(([name, value]) => ({ name, total: value, percent: spent > 0 ? (value / spent) * 100 : 0 }))
      .sort((a, b) => b.total - a.total),
  }
}
