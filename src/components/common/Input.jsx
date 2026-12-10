import { forwardRef, useId } from 'react'

const Input = forwardRef(function Input(
  {
    className = '',
    describedBy,
    error,
    hint,
    id,
    label,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    wrapperClassName = '',
    ...inputProps
  },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const messageIds = [
    ariaDescribedBy,
    describedBy,
    hint ? hintId : undefined,
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`w-full ${wrapperClassName}`}>
      {label && (
        <label
          className="mb-1.5 block text-sm font-medium text-foreground"
          htmlFor={inputId}
        >
          {label}
        </label>
      )}
      <input
        {...inputProps}
        aria-describedby={messageIds || undefined}
        aria-errormessage={error ? errorId : undefined}
        aria-invalid={error ? true : ariaInvalid}
        className={[
          'min-h-11 w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-foreground shadow-sm',
          'placeholder:text-subtle transition-colors duration-150 ease-standard',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1',
          'disabled:cursor-not-allowed disabled:bg-page disabled:text-subtle',
          error
            ? 'border-danger-700 focus-visible:ring-danger-700'
            : 'border-border hover:border-slate-400',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        id={inputId}
        ref={ref}
      />
      {hint && (
        <p className="mt-1.5 text-sm text-muted" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p
          aria-live="polite"
          className="mt-1.5 text-sm font-medium text-danger-700"
          id={errorId}
        >
          {error}
        </p>
      )}
    </div>
  )
})

export default Input
