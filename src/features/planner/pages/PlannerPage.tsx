import { CalendarClock, CheckCircle2, CircleDashed, ListChecks, Pencil, Plus, Search, Timer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { Select } from '../../../components/forms/Select'
import { Textarea } from '../../../components/forms/Textarea'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Modal } from '../../../components/ui/Modal'
import { formatDate, isPastDate, isValidISODate } from '../../../lib/date'
import { formatPercent } from '../../../lib/format'
import type { Task, TaskPriority, TaskStatus } from '../../../types/task'
import { EventScopePage } from '../../events/components/EventScopePage'
import type { ManagedEvent } from '../../events/types/managedEvent'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  addTask,
  deleteTask,
  listTasks,
  setTaskStatus,
  updateTask,
} from '../services/tasks.service'

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  High: 'bg-red-50 text-red-800',
  Medium: 'bg-gold-light text-forest',
  Low: 'bg-forest-light text-forest',
}

interface TaskFormState {
  title: string
  description: string
  dueDate: string
  priority: TaskPriority
}

const EMPTY_FORM: TaskFormState = { title: '', description: '', dueDate: '', priority: 'Medium' }

function TasksTool({ event }: { event: ManagedEvent }) {
  const [tasks, setTasks] = useState<Task[]>(() => listTasks(event.id))
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'All' | TaskStatus>('All')
  const [editing, setEditing] = useState<Task | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [form, setForm] = useState<TaskFormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof TaskFormState, string>>>({})
  const [toDelete, setToDelete] = useState<Task | null>(null)
  const [error, setError] = useState<string | null>(null)

  const completed = tasks.filter((task) => task.status === 'Completed').length
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length
  const pending = tasks.filter((task) => task.status === 'Pending').length
  const progress = tasks.length ? (completed / tasks.length) * 100 : 0
  const isOverdue = (task: Task) => task.status !== 'Completed' && isValidISODate(task.dueDate) && isPastDate(task.dueDate)
  const overdue = tasks.filter(isOverdue).length

  const query = search.trim().toLowerCase()
  const visible = tasks.filter(
    (task) =>
      (filter === 'All' || task.status === filter) &&
      (!query || task.title.toLowerCase().includes(query) || task.description.toLowerCase().includes(query)),
  )

  function run(action: () => void) {
    try {
      setError(null)
      action()
      setTasks(listTasks(event.id))
      return true
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
      return false
    }
  }

  function openForm(task?: Task) {
    setEditing(task ?? null)
    setForm(task ? { title: task.title, description: task.description, dueDate: task.dueDate, priority: task.priority } : { ...EMPTY_FORM, dueDate: event.date })
    setErrors({})
    setIsFormOpen(true)
  }

  function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault()
    const next: typeof errors = {}
    if (!form.title.trim()) next.title = 'Enter a task title.'
    else if (form.title.trim().length > 120) next.title = 'Keep the title under 120 characters.'
    if (!form.dueDate) next.dueDate = 'Choose a due date.'
    else if (!isValidISODate(form.dueDate)) next.dueDate = 'Enter a valid date.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const saved = run(() => {
      if (editing) updateTask(editing.id, form)
      else addTask(event.id, form)
    })
    if (saved) setIsFormOpen(false)
  }

  return (
    <>
      {error && <ErrorMessage message={error} />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total tasks', value: tasks.length, icon: ListChecks, tone: 'text-ink' },
          { label: 'Completed', value: completed, icon: CheckCircle2, tone: 'text-forest' },
          { label: 'In progress', value: inProgress, icon: Timer, tone: 'text-burgundy' },
          { label: 'Pending', value: pending, icon: CircleDashed, tone: 'text-muted-dark' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} padding="sm" role="region" aria-label={label}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-dark">{label}</p>
              <Icon className="h-5 w-5 text-muted" aria-hidden="true" />
            </div>
            <p className={`mt-2 font-display text-3xl font-semibold ${tone}`}>{value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-semibold text-ink">Overall progress</h2>
          <span className="text-sm font-semibold text-forest">{formatPercent(progress)}</span>
        </div>
        <div
          role="progressbar"
          aria-label="Task completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          className="h-3 overflow-hidden rounded-full bg-champagne-light"
        >
          <div className="h-full rounded-full bg-forest transition-all" style={{ width: `${progress}%` }} />
        </div>
        {overdue > 0 && <p className="mt-3 text-sm font-medium text-red-800">{overdue === 1 ? '1 task is' : `${overdue} tasks are`} overdue.</p>}
      </Card>

      <Card>
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink">Tasks</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="sm:w-60">
              <label htmlFor="task-search" className="sr-only">Search tasks</label>
              <Input id="task-search" icon={Search} type="search" placeholder="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="sm:w-44">
              <label htmlFor="task-filter" className="sr-only">Filter by status</label>
              <Select id="task-filter" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
                <option value="All">All statuses</option>
                {TASK_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </Select>
            </div>
            <Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" />Add task</Button>
          </div>
        </div>

        {tasks.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="No tasks yet"
            description="Break your event down into steps, like booking the venue or sending invitations."
            action={<Button onClick={() => openForm()}>Add your first task</Button>}
          />
        ) : visible.length === 0 ? (
          <EmptyState icon={Search} title="No tasks match" description="Try a different search or status." />
        ) : (
          <ul className="space-y-3">
            {visible.map((task) => (
              <li key={task.id} className="rounded-2xl border border-champagne p-4 sm:p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={`break-words font-semibold ${task.status === 'Completed' ? 'text-muted-dark line-through' : 'text-ink'}`}>{task.title}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[task.priority]}`}>{task.priority} priority</span>
                      {isOverdue(task) && <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-800">Overdue</span>}
                    </div>
                    {task.description && <p className="mt-1.5 whitespace-pre-line break-words text-sm text-muted-dark">{task.description}</p>}
                    <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-dark">
                      <CalendarClock className="h-4 w-4" aria-hidden="true" />
                      Due {isValidISODate(task.dueDate) ? formatDate(task.dueDate) : task.dueDate}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="w-40">
                      <label htmlFor={`status-${task.id}`} className="sr-only">Status of {task.title}</label>
                      <Select id={`status-${task.id}`} value={task.status} onChange={(e) => run(() => setTaskStatus(task.id, e.target.value as TaskStatus))}>
                        {TASK_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                      </Select>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => openForm(task)} aria-label={`Edit ${task.title}`}>
                      <Pencil className="h-4 w-4" aria-hidden="true" />Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setToDelete(task)} aria-label={`Delete ${task.title}`}>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />Delete
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editing ? 'Edit task' : 'Add a task'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="task-form">{editing ? 'Save changes' : 'Add task'}</Button>
          </>
        }
      >
        <form id="task-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField label="Task title" error={errors.title}>
            {(field) => <Input {...field} value={form.title} maxLength={120} placeholder="e.g. Book the photographer" onChange={(e) => setForm({ ...form, title: e.target.value })} />}
          </FormField>
          <FormField label="Description" optional>
            {(field) => <Textarea {...field} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />}
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Due date" error={errors.dueDate}>
              {(field) => <Input {...field} type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />}
            </FormField>
            <FormField label="Priority">
              {(field) => (
                <Select {...field} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}>
                  {TASK_PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                </Select>
              )}
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this task?"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) run(() => deleteTask(toDelete.id))
          setToDelete(null)
        }}
      >
        “{toDelete?.title}” will be removed from your list. This cannot be undone.
      </ConfirmDialog>
    </>
  )
}

export function PlannerPage() {
  return (
    <EventScopePage title="Task management" description="Organize and track everything that needs to happen before your event.">
      {(event) => <TasksTool event={event} />}
    </EventScopePage>
  )
}
