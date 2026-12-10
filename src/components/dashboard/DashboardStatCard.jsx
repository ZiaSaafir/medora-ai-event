import { Card } from '../common/index.js'

function DashboardStatCard({ detail, icon: Icon, label, value }) {
  return (
    <Card className="flex min-w-0 items-start gap-4 p-5 sm:p-6">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-800">
        <Icon aria-hidden="true" size={21} />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-muted">{label}</p>
        <p
          aria-label={`${label}: ${value}`}
          className="mt-1 text-2xl font-semibold tracking-tight text-brand-950"
        >
          {value}
        </p>
        <p className="mt-1 text-xs leading-5 text-subtle">{detail}</p>
      </div>
    </Card>
  )
}

export default DashboardStatCard
