import { Clock3 } from 'lucide-react'
import { Card } from '../../components/common/index.js'
import AccountLayout from '../../components/layout/AccountLayout.jsx'
import useAuth from '../../hooks/useAuth.js'

function DoctorPendingPage() {
  const { user } = useAuth()

  return (
    <AccountLayout pageLabel="Verification pending" title="Doctor access review">
      <Card className="flex items-start gap-4 p-5 sm:p-7">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-warning-50 text-warning-800">
          <Clock3 aria-hidden="true" size={22} />
        </span>
        <div>
          <h2 className="font-semibold text-brand-950">
            Your request is awaiting verification
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            {user?.email} has a doctor-access request on file. A project
            administrator must complete a separate verification process before
            doctor permissions are granted. Selecting “Doctor” during
            registration does not grant access.
          </p>
        </div>
      </Card>
    </AccountLayout>
  )
}

export default DoctorPendingPage
