import type { LucideIcon } from 'lucide-react'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { PageHeader } from '../../../components/ui/PageHeader'

interface DashboardSectionPageProps {
  title: string
  description: string
  icon: LucideIcon
  feature: string
}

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
