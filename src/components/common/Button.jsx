import { forwardRef } from 'react'
import { LoaderCircle } from 'lucide-react'

const variants = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 active:bg-brand-900',
  secondary:
    'bg-accent-50 text-accent-800 hover:bg-accent-100 active:bg-teal-200',
  outline:
    'border border-border bg-surface text-brand-800 hover:bg-page active:bg-slate-100',
  ghost: 'text-brand-800 hover:bg-page active:bg-slate-100',
  danger: 'bg-danger-700 text-white hover:bg-red-800 active:bg-red-900',
}

const sizes = {
  sm: 'min-h-9 gap-2 px-3 text-sm',
  md: 'min-h-11 gap-2.5 px-4 text-sm',
  lg: 'min-h-12 gap-2.5 px-5 text-base',
  icon: 'size-10 p-2',
}

const Button = forwardRef(function Button(
  {
    children,
    className = '',
    disabled = false,
    fullWidth = false,
    href,
    leftIcon,
    loading = false,
    onClick,
    rightIcon,
    size = 'md',
    type = 'button',
    variant = 'primary',
    ...buttonProps
  },
  ref,
) {
  const Element = href ? 'a' : 'button'
  const unavailable = disabled || loading
  const classes = [
    'inline-flex items-center justify-center rounded-control font-medium',
    'transition-colors duration-150 ease-standard',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-55 aria-disabled:pointer-events-none aria-disabled:opacity-55',
    variants[variant] ?? variants.primary,
    sizes[size] ?? sizes.md,
    fullWidth && 'w-full',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  function handleClick(event) {
    if (href && unavailable) {
      event.preventDefault()
      return
    }

    onClick?.(event)
  }

  return (
    <Element
      {...buttonProps}
      aria-busy={loading || undefined}
      aria-disabled={href && unavailable ? true : undefined}
      className={classes}
      disabled={!href && unavailable}
      href={href && !unavailable ? href : undefined}
      onClick={handleClick}
      ref={ref}
      tabIndex={href && unavailable ? -1 : buttonProps.tabIndex}
      type={href ? undefined : type}
    >
      {loading ? (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && (
        <span className="inline-flex shrink-0">{rightIcon}</span>
      )}
    </Element>
  )
})

export default Button
