import { createEventStore, isRecord } from '../../../lib/eventStore'
import type { Task, TaskPriority, TaskStatus } from '../../../types/task'

export const TASK_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed']
export const TASK_PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High']

function isTask(value: unknown): value is Task {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.eventId === 'string' &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.dueDate === 'string' &&
    (TASK_PRIORITIES as string[]).includes(value.priority as string) &&
    (TASK_STATUSES as string[]).includes(value.status as string)
  )
}

const store = createEventStore<Task>('velora:tasks', isTask)

export type TaskInput = Pick<Task, 'title' | 'description' | 'dueDate' | 'priority'>

export const listTasks = (eventId: string) =>
  store.list(eventId).sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title))

export function addTask(eventId: string, input: TaskInput): Task {
  const task: Task = {
    id: store.newId('task'),
    eventId,
    title: input.title.trim(),
    description: input.description.trim(),
    dueDate: input.dueDate,
    priority: input.priority,
    status: 'Pending',
  }
  store.add(task)
  return task
}

export const updateTask = (id: string, input: TaskInput) =>
  store.update(id, (task) => ({ ...task, ...input, title: input.title.trim(), description: input.description.trim() }))

export const setTaskStatus = (id: string, status: TaskStatus) => store.update(id, (task) => ({ ...task, status }))
export const deleteTask = (id: string) => store.remove(id)
export const deleteTasksForEvent = (eventId: string) => store.removeForEvent(eventId)
