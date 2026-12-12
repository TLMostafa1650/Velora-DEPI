export type EventCategory =
  | 'wedding'
  | 'birthday'
  | 'graduation'
  | 'engagement'
  | 'corporate'
  | 'baby-shower'

export interface Event {
  id: string
  title: string
  category: EventCategory
  description: string
  image: string
  date: string
  location: string
  startingPrice: number
}
