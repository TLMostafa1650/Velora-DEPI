import type { LucideIcon } from 'lucide-react'
import { Card } from '../../../components/cards/Card'

interface SummaryCardProps {
  icon: LucideIcon
  label: string
  value: number
  detail: string
}

export function SummaryCard({ icon: Icon, label, value, detail }: SummaryCardProps) {
  return (
    <Card as="section" aria-label={label}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-dark">{label}</p>
          <p className="mt-2 font-display text-4xl font-semibold text-ink">{value}</p>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-champagne-light text-burgundy">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-sm text-muted-dark">{detail}</p>
    </Card>
  )
}
