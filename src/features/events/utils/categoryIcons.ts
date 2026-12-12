import { Baby, Briefcase, Cake, Gem, GraduationCap, Heart } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { EventCategory } from '../../../types/event'

export const CATEGORY_ICONS: Record<EventCategory, LucideIcon> = {
  wedding: Heart,
  birthday: Cake,
  graduation: GraduationCap,
  engagement: Gem,
  corporate: Briefcase,
  'baby-shower': Baby,
}