export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-burgundy text-white hover:bg-burgundy-dark shadow-sm',
  secondary: 'border border-champagne-dark bg-white text-ink hover:border-burgundy hover:text-burgundy',
  ghost: 'text-ink hover:bg-champagne-light',
  danger: 'border border-red-300 bg-white text-red-800 hover:bg-red-50',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
}

interface ButtonStyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  className?: string
}

/** Class names shared by <Button> and by links that should look like buttons. */
export function buttonStyles({ variant = 'primary', size = 'md', fullWidth, className = '' }: ButtonStyleOptions = {}) {
  return [
    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-60',
    variants[variant],
    sizes[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
}
