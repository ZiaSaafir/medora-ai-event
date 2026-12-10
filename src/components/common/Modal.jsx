import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import Button from './Button.jsx'

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-2xl',
}

function Modal({
  children,
  closeLabel = 'Close dialog',
  closeOnBackdrop = true,
  description,
  onClose,
  open,
  size = 'md',
  title,
}) {
  const dialogRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  function handleCancel(event) {
    event.preventDefault()
    onClose()
  }

  function handleDialogClick(event) {
    if (closeOnBackdrop && event.target === dialogRef.current) {
      onClose()
    }
  }

  return (
    <dialog
      aria-describedby={description ? descriptionId : undefined}
      aria-labelledby={titleId}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] border-0 bg-transparent p-0 text-left text-foreground backdrop:bg-brand-950/45 backdrop:backdrop-blur-[2px]"
      onCancel={handleCancel}
      onClick={handleDialogClick}
      ref={dialogRef}
    >
      <div
        className={`mx-auto max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-dialog bg-surface shadow-modal ring-1 ring-brand-950/10 ${sizes[size] ?? sizes.md}`}
      >
        <header className="flex items-start justify-between gap-5 border-b border-border px-5 py-5 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              <span id={titleId}>{title}</span>
            </h2>
            {description && (
              <p className="mt-1.5 text-sm leading-6 text-muted" id={descriptionId}>
                {description}
              </p>
            )}
          </div>
          <Button
            aria-label={closeLabel}
            className="shrink-0"
            onClick={onClose}
            size="icon"
            variant="ghost"
          >
            <X aria-hidden="true" size={18} />
          </Button>
        </header>
        <div className="px-5 py-5 sm:px-6 sm:py-6">{children}</div>
      </div>
    </dialog>
  )
}

export default Modal
