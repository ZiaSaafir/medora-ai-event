function DashboardEmptyState({ action, description, icon: Icon, title }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-control border border-dashed border-border bg-page/70 px-5 py-8 text-center">
      {Icon && (
        <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-50 text-accent-800">
          <Icon aria-hidden="true" size={21} />
        </span>
      )}
      <h3 className="mt-4 text-sm font-semibold text-brand-950">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-muted">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export default DashboardEmptyState
