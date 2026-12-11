export type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

export type TaskPriority = 'Low' | 'Medium' | 'High'

export interface Task {
  id: string
  eventId: string
  title: string
  description: string
  dueDate: string
  priority: TaskPriority
  status: TaskStatus
}