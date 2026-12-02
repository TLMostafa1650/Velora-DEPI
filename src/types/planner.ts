export interface PlannedEvent {
  id: string
  title: string
  eventDate: string
  location: string
  guestCount: number
  budget: number
}

export interface EventTask {
  id: string
  eventId: string
  title: string
  completed: boolean
  dueDate?: string
}

export interface Guest {
  id: string
  eventId: string
  name: string
  email?: string
  rsvp: 'pending' | 'accepted' | 'declined'
}

export interface BudgetItem {
  id: string
  eventId: string
  title: string
  category: string
  estimatedCost: number
  actualCost?: number
}
