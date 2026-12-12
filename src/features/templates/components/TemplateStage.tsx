import { useLayoutEffect, useRef, useState } from 'react'
import type { InvitationData, TemplateDefinition } from '../types'

interface TemplateStageProps {
  template: TemplateDefinition
  data: InvitationData
  /** Templates are drawn 320px wide; `scale` enlarges or shrinks them. */
  scale?: number
  className?: string
}

/**
 * Draws a template at a chosen size and reserves the scaled height, so layout stays correct.
 * Templates only render data, they never store anything.
 */
export function TemplateStage({ template, data, scale = 1, className = '' }: TemplateStageProps) {
  const Design = template.component
  const inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)

  useLayoutEffect(() => {
    const node = inner.current
    if (!node) return
    const update = () => setHeight(node.offsetHeight)
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={`mx-auto ${className}`} style={{ width: 320 * scale, height: height * scale || undefined, maxWidth: '100%' }}>
      <div ref={inner} style={{ width: 320, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        <Design data={data} />
      </div>
    </div>
  )
}
