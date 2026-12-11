export interface Budget {
  id: string
  eventId: string
  totalBudget: number
  createdAt: string
}
export interface Expense {
  id: string
  budgetId: string
  title: string
  amount: number
  category: string
  date: string
  isPaid: boolean
}