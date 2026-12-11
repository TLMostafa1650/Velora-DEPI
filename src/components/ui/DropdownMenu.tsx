import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

export interface DropdownItem {
  label: string
  icon?: LucideIcon
  /** Navigates when selected. */
  to?: string
  /** Runs when selected (use for actions such as logging out). */
  onSelect?: () => void
  tone?: 'default' | 'danger'
  separatorBefore?: boolean
}

interface DropdownMenuProps {
  /** Accessible name for the trigger button. */
  label: string
  trigger: ReactNode
  items: DropdownItem[]
  align?: 'left' | 'right'
  /** Optional non-interactive content above the items (e.g. the signed-in user). */
  header?: ReactNode
  triggerClassName?: string
}

export function DropdownMenu({ label, trigger, items, align = 'right', header, triggerClassName = '' }: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const menuItems = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open])

  const close = (returnFocus = false) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  const openAndFocus = (position: 'first' | 'last') => {
    setOpen(true)
    requestAnimationFrame(() => {
      const list = menuItems()
      ;(position === 'first' ? list[0] : list[list.length - 1])?.focus()
    })
  }

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openAndFocus('first')
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      openAndFocus('last')
    }
  }

  const onMenuKeyDown = (event: KeyboardEvent) => {
    const list = menuItems()
    const index = list.indexOf(document.activeElement as HTMLElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      list[(index + 1) % list.length]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      list[(index - 1 + list.length) % list.length]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      list[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      list[list.length - 1]?.focus()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    } else if (event.key === 'Tab') {
      close()
    }
  }

  const itemClass = (tone: DropdownItem['tone']) =>
    `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors focus:outline-none focus-visible:bg-champagne-light ${
      tone === 'danger' ? 'text-red-800 hover:bg-red-50 focus-visible:bg-red-50' : 'text-ink hover:bg-champagne-light'
    }`

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={onTriggerKeyDown}
        className={`rounded-full ${triggerClassName}`}
      >
        {trigger}
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={onMenuKeyDown}
          className={`absolute z-50 mt-2 w-60 rounded-2xl border border-champagne bg-white p-1.5 shadow-lift ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          {header && <div className="border-b border-champagne px-3 pb-2.5 pt-2">{header}</div>}
          <div className={header ? 'pt-1.5' : ''}>
            {items.map((item) => {
              const Icon = item.icon
              const content = (
                <>
                  {Icon && <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />}
                  {item.label}
                </>
              )
              return (
                <div key={item.label}>
                  {item.separatorBefore && <div role="separator" className="my-1.5 h-px bg-champagne" />}
                  {item.to ? (
                    <Link role="menuitem" tabIndex={-1} to={item.to} onClick={() => close()} className={itemClass(item.tone)}>
                      {content}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      onClick={() => {
                        close()
                        item.onSelect?.()
                      }}
                      className={itemClass(item.tone)}
                    >
                      {content}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
