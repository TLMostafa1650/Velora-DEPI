type SectionHeadingProps = { title: string; description?: string }

export function SectionHeading({ title, description }: SectionHeadingProps) {
  return (
    <div className="mb-6">
      <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
      {description && <p className="mt-2 text-sm text-muted-dark">{description}</p>}
    </div>
  )
}
