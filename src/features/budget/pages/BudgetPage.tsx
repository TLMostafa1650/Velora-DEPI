import { CircleCheck, Pencil, Plus, Receipt, Search, Trash2, TriangleAlert, Wallet } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { Select } from '../../../components/forms/Select'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Modal } from '../../../components/ui/Modal'
import { formatDate, isValidISODate } from '../../../lib/date'
import { formatCurrency, formatPercent } from '../../../lib/format'
import type { Expense } from '../../../types/budget'
import { EventScopePage } from '../../events/components/EventScopePage'
import type { ManagedEvent } from '../../events/types/managedEvent'
import {
  EXPENSE_CATEGORIES,
  addExpense,
  deleteExpense,
  getTotalBudget,
  listExpenses,
  setTotalBudget,
  summarizeBudget,
  toggleExpensePaid,
  updateExpense,
} from '../services/budget.service'

interface ExpenseForm {
  title: string
  amount: string
  category: string
  date: string
}

const MAX_AMOUNT = 100_000_000

function BudgetTool({ event }: { event: ManagedEvent }) {
  const [total, setTotal] = useState(() => getTotalBudget(event.id))
  const [expenses, setExpenses] = useState<Expense[]>(() => listExpenses(event.id))
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [error, setError] = useState<string | null>(null)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)
  const [form, setForm] = useState<ExpenseForm>({ title: '', amount: '', category: EXPENSE_CATEGORIES[0], date: event.date })
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ExpenseForm, string>>>({})
  const [toDelete, setToDelete] = useState<Expense | null>(null)

  const [isTotalOpen, setIsTotalOpen] = useState(false)
  const [totalDraft, setTotalDraft] = useState('')
  const [totalError, setTotalError] = useState<string>()

  const summary = summarizeBudget(total, expenses)
  const usedWidth = Math.min(summary.usedPercent, 100)
  const nearLimit = !summary.overBudget && summary.usedPercent >= 90 && total > 0

  const query = search.trim().toLowerCase()
  const visible = expenses.filter(
    (expense) =>
      (category === 'All' || expense.category === category) &&
      (!query || expense.title.toLowerCase().includes(query) || expense.category.toLowerCase().includes(query)),
  )
  const knownCategories = [...new Set<string>([...EXPENSE_CATEGORIES, ...expenses.map((e) => e.category)])]

  function run(action: () => void) {
    try {
      setError(null)
      action()
      setExpenses(listExpenses(event.id))
      return true
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
      return false
    }
  }

  function openForm(expense?: Expense) {
    setEditing(expense ?? null)
    setForm(
      expense
        ? { title: expense.title, amount: String(expense.amount), category: expense.category, date: expense.date }
        : { title: '', amount: '', category: EXPENSE_CATEGORIES[0], date: event.date },
    )
    setFormErrors({})
    setIsFormOpen(true)
  }

  function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault()
    const amount = Number(form.amount)
    const next: typeof formErrors = {}
    if (!form.title.trim()) next.title = 'Enter what this expense is for.'
    if (!form.amount.trim() || !Number.isFinite(amount) || amount <= 0) next.amount = 'Enter an amount greater than zero.'
    else if (amount > MAX_AMOUNT) next.amount = 'This amount is too large.'
    if (!form.category) next.category = 'Choose a category.'
    if (!form.date || !isValidISODate(form.date)) next.date = 'Choose a valid date.'
    setFormErrors(next)
    if (Object.keys(next).length > 0) return

    const input = { title: form.title, amount, category: form.category, date: form.date }
    const saved = run(() => {
      if (editing) updateExpense(editing.id, input)
      else addExpense(event.id, input)
    })
    if (saved) setIsFormOpen(false)
  }

  function handleSaveTotal(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault()
    const amount = Number(totalDraft)
    if (!totalDraft.trim() || !Number.isFinite(amount) || amount < 0 || amount > MAX_AMOUNT) {
      setTotalError('Enter a valid budget of zero or more.')
      return
    }
    try {
      setTotalBudget(event.id, amount)
      setTotal(amount)
      setError(null)
      setIsTotalOpen(false)
    } catch (caught) {
      setTotalError(caught instanceof Error ? caught.message : 'We could not save the budget.')
    }
  }

  const stats = [
    { label: 'Total budget', value: formatCurrency(total), tone: 'text-ink' },
    { label: 'Total expenses', value: formatCurrency(summary.spent), tone: 'text-ink' },
    { label: summary.remaining < 0 ? 'Over budget by' : 'Remaining', value: formatCurrency(Math.abs(summary.remaining)), tone: summary.remaining < 0 ? 'text-red-800' : 'text-forest' },
    { label: 'Paid / unpaid', value: `${formatCurrency(summary.paid)} / ${formatCurrency(summary.unpaid)}`, tone: 'text-ink', small: true },
  ]

  return (
    <>
      {error && <ErrorMessage message={error} />}

      {total === 0 && (
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-ink">Set your budget</h2>
            <p className="mt-1 text-sm text-muted-dark">Tell us how much you plan to spend and we will track what is left.</p>
          </div>
          <Button onClick={() => { setTotalDraft(''); setTotalError(undefined); setIsTotalOpen(true) }}><Wallet className="h-4 w-4" aria-hidden="true" />Set total budget</Button>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, tone, small }) => (
          <Card key={label} padding="sm" role="region" aria-label={label}>
            <p className="text-sm text-muted-dark">{label}</p>
            <p className={`mt-2 break-words font-display font-semibold ${small ? 'text-xl' : 'text-2xl'} ${tone}`}>{value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-semibold text-ink">Budget usage</h2>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-ink">{formatPercent(summary.usedPercent)}</span>
            {total > 0 && (
              <Button size="sm" variant="secondary" onClick={() => { setTotalDraft(String(total)); setTotalError(undefined); setIsTotalOpen(true) }}>
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />Edit budget
              </Button>
            )}
          </div>
        </div>
        <div
          role="progressbar"
          aria-label="Budget used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(100, Math.round(summary.usedPercent))}
          className="h-3 overflow-hidden rounded-full bg-champagne-light"
        >
          <div className={`h-full rounded-full transition-all ${summary.overBudget ? 'bg-red-700' : nearLimit ? 'bg-gold' : 'bg-forest'}`} style={{ width: `${usedWidth}%` }} />
        </div>
        {summary.overBudget && (
          <p role="alert" className="mt-3 flex items-center gap-2 text-sm font-medium text-red-800">
            <TriangleAlert className="h-4 w-4" aria-hidden="true" />
            {total > 0 ? `You are ${formatCurrency(-summary.remaining)} over your budget.` : 'Set a total budget to see how much is left.'}
          </p>
        )}
        {nearLimit && <p className="mt-3 text-sm font-medium text-burgundy">You have used most of your budget.</p>}
      </Card>

      <Card>
        <h2 className="mb-5 font-display text-2xl font-semibold text-ink">Expenses by category</h2>
        {summary.byCategory.length === 0 ? (
          <p className="text-sm text-muted-dark">Add an expense to see where your money goes.</p>
        ) : (
          <ul className="space-y-4">
            {summary.byCategory.map((item) => (
              <li key={item.name}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-ink">{item.name}</span>
                  <span className="text-muted-dark">{formatCurrency(item.total)} · {formatPercent(item.percent)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-champagne-light">
                  <div className="h-full rounded-full bg-burgundy" style={{ width: `${item.percent}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink">Expenses</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="sm:w-56">
              <label htmlFor="expense-search" className="sr-only">Search expenses</label>
              <Input id="expense-search" icon={Search} type="search" placeholder="Search expenses" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="sm:w-44">
              <label htmlFor="expense-category-filter" className="sr-only">Filter by category</label>
              <Select id="expense-category-filter" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="All">All categories</option>
                {knownCategories.map((name) => <option key={name} value={name}>{name}</option>)}
              </Select>
            </div>
            <Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" />Add expense</Button>
          </div>
        </div>

        {expenses.length === 0 ? (
          <EmptyState icon={Receipt} title="No expenses yet" description="Record what you spend on the venue, photography, decoration and more." action={<Button onClick={() => openForm()}>Add your first expense</Button>} />
        ) : visible.length === 0 ? (
          <EmptyState icon={Search} title="No expenses found" description="Try a different search or category." />
        ) : (
          <ul className="divide-y divide-champagne">
            {visible.map((expense) => (
              <li key={expense.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="break-words font-semibold text-ink">{expense.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-dark">{expense.category} · {isValidISODate(expense.date) ? formatDate(expense.date) : expense.date}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <p className="mr-2 font-semibold text-ink">{formatCurrency(expense.amount)}</p>
                  <button
                    type="button"
                    onClick={() => run(() => toggleExpensePaid(expense.id))}
                    aria-label={`${expense.title}: ${expense.isPaid ? 'paid' : 'unpaid'}. Mark as ${expense.isPaid ? 'unpaid' : 'paid'}`}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${expense.isPaid ? 'bg-forest-light text-forest hover:bg-forest/20' : 'bg-gold-light text-forest hover:bg-gold/40'}`}
                  >
                    {expense.isPaid && <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                    {expense.isPaid ? 'Paid' : 'Unpaid'}
                  </button>
                  <Button size="sm" variant="secondary" onClick={() => openForm(expense)} aria-label={`Edit ${expense.title}`}><Pencil className="h-4 w-4" aria-hidden="true" />Edit</Button>
                  <Button size="sm" variant="danger" onClick={() => setToDelete(expense)} aria-label={`Delete ${expense.title}`}><Trash2 className="h-4 w-4" aria-hidden="true" />Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editing ? 'Edit expense' : 'Add an expense'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="expense-form">{editing ? 'Save changes' : 'Add expense'}</Button>
          </>
        }
      >
        <form id="expense-form" onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
          <FormField label="Expense name" error={formErrors.title} className="sm:col-span-2">
            {(field) => <Input {...field} value={form.title} maxLength={120} placeholder="e.g. Wedding hall deposit" onChange={(e) => setForm({ ...form, title: e.target.value })} />}
          </FormField>
          <FormField label="Amount (EGP)" error={formErrors.amount}>
            {(field) => <Input {...field} type="number" inputMode="decimal" min="0" step="any" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />}
          </FormField>
          <FormField label="Category" error={formErrors.category}>
            {(field) => (
              <Select {...field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {knownCategories.map((name) => <option key={name} value={name}>{name}</option>)}
              </Select>
            )}
          </FormField>
          <FormField label="Date" error={formErrors.date} className="sm:col-span-2">
            {(field) => <Input {...field} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />}
          </FormField>
        </form>
      </Modal>

      <Modal
        open={isTotalOpen}
        onClose={() => setIsTotalOpen(false)}
        title="Total budget"
        description="The most you plan to spend on this event."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsTotalOpen(false)}>Cancel</Button>
            <Button type="submit" form="total-form">Save budget</Button>
          </>
        }
      >
        <form id="total-form" onSubmit={handleSaveTotal} noValidate>
          <FormField label="Budget (EGP)" error={totalError}>
            {(field) => <Input {...field} type="number" inputMode="decimal" min="0" step="any" value={totalDraft} onChange={(e) => setTotalDraft(e.target.value)} />}
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this expense?"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) run(() => deleteExpense(toDelete.id))
          setToDelete(null)
        }}
      >
        “{toDelete?.title}” will be removed from your budget. This cannot be undone.
      </ConfirmDialog>
    </>
  )
}

export function BudgetPage() {
  return (
    <EventScopePage title="Budget planner" description="Set a budget for your event and keep track of every expense.">
      {(event) => <BudgetTool event={event} />}
    </EventScopePage>
  )
}
