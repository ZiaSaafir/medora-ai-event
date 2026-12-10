const variants = {
  neutral: 'bg-slate-100 text-slate-700',
  primary: 'bg-blue-50 text-brand-800',
  info: 'bg-accent-50 text-accent-800',
  success: 'bg-success-50 text-success-800',
  warning: 'bg-warning-50 text-warning-800',
  danger: 'bg-danger-50 text-danger-700',
}

function Badge({
  children,
  className = '',
  dot = false,
  variant = 'neutral',
  ...props
}) {
  const classes = [
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium leading-4',
    variants[variant] ?? variants.neutral,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} {...props}>
      {dot && (
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      )}
      {children}
    </span>
  )
}

export default Badge
