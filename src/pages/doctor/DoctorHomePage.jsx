import { ShieldCheck } from 'lucide-react'
import { Card } from '../../components/common/index.js'
import AccountLayout from '../../components/layout/AccountLayout.jsx'
import useAuth from '../../hooks/useAuth.js'

function DoctorHomePage() {
  const { account, user } = useAuth()
  const displayName = account?.profile.full_name || user?.email || 'Doctor'

  return (
    <AccountLayout pageLabel="Verified doctor" title={`Welcome, ${displayName}`}>
      <Card className="flex items-start gap-4 p-5 sm:p-7">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-success-50 text-success-800">
          <ShieldCheck aria-hidden="true" size={22} />
        </span>
        <div>
          <h2 className="font-semibold text-brand-950">
            Your doctor account is verified
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Doctor access was granted through the configured verification
            process. Patient records are not available in this initial release;
            future access must be authorized and enforced by backend policies.
          </p>
        </div>
      </Card>
    </AccountLayout>
  )
}

export default DoctorHomePage
