import type { LucideIcon } from 'lucide-react'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { PageHeader } from '../../../components/ui/PageHeader'

interface DashboardSectionPageProps {
  title: string
  description: string
  icon: LucideIcon
  /** Name of the feature that will fill this section, shown to the team. */
  feature: string
}

/**
 * Temporary stand-in for dashboard sections owned by other features. To integrate,
 * replace the matching element in `app/router.tsx` with the real page component.
 */
export function DashboardSectionPage({ title, description, icon, feature }: DashboardSectionPageProps) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <EmptyState icon={icon} title={`${title} is on its way`} description={`This section will be provided by the ${feature} feature and appears here once it is connected.`} />
      </Card>
    </>
  )
}
