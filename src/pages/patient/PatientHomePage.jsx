import { FileText, HeartPulse, ShieldCheck } from 'lucide-react'
import { Card } from '../../components/common/index.js'
import AccountLayout from '../../components/layout/AccountLayout.jsx'
import useAuth from '../../hooks/useAuth.js'

const nextSteps = [
  {
    icon: FileText,
    title: 'Medical records',
    description: 'Document management will be added in a future release.',
  },
  {
    icon: HeartPulse,
    title: 'Report summaries',
    description: 'AI summaries are not available yet.',
  },
  {
    icon: ShieldCheck,
    title: 'Sharing controls',
    description: 'Doctor sharing will be enabled after backend policies are ready.',
  },
]

function PatientHomePage() {
  const { account, user } = useAuth()
  const displayName = account?.profile.full_name || user?.email || 'there'

  return (
    <AccountLayout
      pageLabel="Patient"
      title={`Welcome, ${displayName}`}
    >
      <Card className="p-5 sm:p-7">
        <h2 className="text-lg font-semibold text-brand-950">
          Your account is ready
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Authentication is connected. Medical documents and health information
          are not collected or shown in this early account area.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {nextSteps.map(({ description, icon: Icon, title }) => (
            <div
              className="rounded-card border border-border bg-page p-4"
              key={title}
            >
              <Icon aria-hidden="true" className="text-accent-800" size={20} />
              <h3 className="mt-3 text-sm font-semibold text-brand-950">
                {title}
              </h3>
              <p className="mt-1 text-sm leading-5 text-muted">
                {description}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </AccountLayout>
  )
}

export default PatientHomePage
