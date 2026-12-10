import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Clock3,
  FileText,
  HeartPulse,
  History,
  LockKeyhole,
  Share2,
  Sparkles,
  Upload,
  UserRound,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Modal,
} from '../../components/common/index.js'
import DashboardEmptyState from '../../components/dashboard/DashboardEmptyState.jsx'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard.jsx'
import PatientDashboardLayout from '../../components/layout/PatientDashboardLayout.jsx'
import useAuth from '../../hooks/useAuth.js'

const actionNotices = {
  upload: {
    description:
      'Document uploads are not enabled in this release. No file was selected or uploaded.',
    title: 'Uploads are not available yet',
  },
  summary: {
    description:
      'AI summaries are not connected yet. No medical report was processed and no summary was generated.',
    title: 'Summaries are not available yet',
  },
  sharing: {
    description:
      'Doctor sharing is not connected yet. No record access has been created or changed.',
    title: 'Secure sharing is not available yet',
  },
}

function SectionHeading({ action, description, id, title }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2
          className="text-base font-semibold tracking-tight text-brand-950 sm:text-lg"
          id={id}
        >
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm leading-5 text-muted">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}

function PatientHomePage() {
  const { account, user } = useAuth()
  const [activeSection, setActiveSection] = useState('overview')
  const [activeNotice, setActiveNotice] = useState('')
  const displayName =
    account?.profile?.full_name?.trim() || user?.email || 'Patient'

  return (
    <PatientDashboardLayout
      activeSection={activeSection}
      onNavigate={setActiveSection}
    >
      <div className="space-y-8">
        <section
          aria-labelledby="overview-title"
          className="scroll-mt-24"
          id="overview"
        >
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <Badge className="mb-3" variant="info">
                Patient workspace
              </Badge>
              <h1
                className="text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl"
                id="overview-title"
              >
                Welcome back, {displayName}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-base">
                Your personal space for organizing health information and
                keeping track of your records.
              </p>
            </div>
            <div className="flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-xs font-medium text-muted">
              <LockKeyhole
                aria-hidden="true"
                className="text-accent-800"
                size={15}
              />
              Signed in to your patient account
            </div>
          </div>
        </section>

        <div
          className="flex items-start gap-3 rounded-card border border-brand-700/15 bg-brand-700/[0.04] px-4 py-4 sm:px-5"
          role="status"
        >
          <HeartPulse
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-brand-700"
            size={19}
          />
          <p className="text-sm leading-6 text-brand-900">
            Medical record storage, AI summaries, doctor sharing, and activity
            history are not connected yet. This dashboard shows no sample
            patient data, and unavailable counts are marked clearly.
          </p>
        </div>

        <section aria-labelledby="quick-actions-title">
          <SectionHeading
            description="Choose a next step for your health information."
            id="quick-actions-title"
            title="Quick actions"
          />
          <div className="flex flex-wrap gap-3">
            <Button
              leftIcon={<Upload aria-hidden="true" size={17} />}
              onClick={() => setActiveNotice('upload')}
            >
              Upload Medical Record
            </Button>
            <Button
              href="#history"
              leftIcon={<History aria-hidden="true" size={17} />}
              onClick={() => setActiveSection('history')}
              variant="outline"
            >
              View Medical History
            </Button>
            <Button
              leftIcon={<Sparkles aria-hidden="true" size={17} />}
              onClick={() => setActiveNotice('summary')}
              variant="secondary"
            >
              Generate Summary
            </Button>
          </div>
        </section>

        <section aria-label="Record overview" className="grid gap-4 sm:grid-cols-2">
          <DashboardStatCard
            detail="Unavailable until document storage is connected"
            icon={FileText}
            label="Total uploaded documents"
            value="—"
          />
          <DashboardStatCard
            detail="Unavailable until the summary service is connected"
            icon={Sparkles}
            label="AI summaries"
            value="—"
          />
        </section>

        <div className="grid gap-7 xl:grid-cols-[1.4fr_1fr]">
          <section
            aria-labelledby="history-title"
            className="scroll-mt-24"
            id="history"
          >
            <SectionHeading
              description="A chronological view of your medical records."
              id="history-title"
              title="Medical history timeline"
            />
            <Card className="p-4 sm:p-5">
              <DashboardEmptyState
                description="Your timeline will appear when real medical records are connected. No example events or medical details are displayed."
                icon={CalendarDays}
                title="History is not connected yet"
              />
            </Card>
          </section>

          <section aria-labelledby="activity-title" id="activity">
            <SectionHeading
              description="Changes and updates to your account."
              id="activity-title"
              title="Recent activity"
            />
            <Card className="p-4 sm:p-5">
              <DashboardEmptyState
                description="Activity tracking is not available yet, so there are no events to show."
                icon={Clock3}
                title="Activity feed unavailable"
              />
            </Card>
          </section>
        </div>

        <div className="grid gap-7 xl:grid-cols-2">
          <section
            aria-labelledby="records-title"
            className="scroll-mt-24"
            id="records"
          >
            <SectionHeading
              description="Your latest uploaded health documents."
              id="records-title"
              title="Recent medical records"
            />
            <Card className="p-4 sm:p-5">
              <DashboardEmptyState
                description="Document storage is not connected, so existing records cannot be checked and no sample documents are shown."
                icon={FileText}
                title="Records are not available here yet"
                action={
                  <Button
                    onClick={() => setActiveNotice('upload')}
                    size="sm"
                    variant="outline"
                  >
                    Uploads unavailable
                  </Button>
                }
              />
            </Card>
          </section>

          <section
            aria-labelledby="summaries-title"
            className="scroll-mt-24"
            id="summaries"
          >
            <SectionHeading
              description="AI-generated summaries of your reports."
              id="summaries-title"
              title="Recent AI summaries"
            />
            <Card className="p-4 sm:p-5">
              <DashboardEmptyState
                description="The summary service is not connected, so no reports have been processed and no example summaries are displayed."
                icon={Sparkles}
                title="No summaries to display"
                action={
                  <Button
                    leftIcon={<ArrowRight aria-hidden="true" size={15} />}
                    onClick={() => setActiveNotice('summary')}
                    size="sm"
                    variant="ghost"
                  >
                    Learn about summaries
                  </Button>
                }
              />
            </Card>
          </section>
        </div>

        <div className="grid gap-7 xl:grid-cols-2">
          <section
            aria-labelledby="upload-title"
            className="scroll-mt-24"
            id="upload"
          >
            <SectionHeading
              description="Document upload status."
              id="upload-title"
              title="Upload documents"
            />
            <Card className="p-4 sm:p-5">
              <DashboardEmptyState
                description="Secure document upload has not been enabled. No files are being collected or stored from this page."
                icon={Upload}
                title="Uploads are not enabled"
                action={
                  <Button
                    leftIcon={<Upload aria-hidden="true" size={15} />}
                    onClick={() => setActiveNotice('upload')}
                    size="sm"
                  >
                    Upload Medical Record
                  </Button>
                }
              />
            </Card>
          </section>

          <section
            aria-labelledby="sharing-title"
            className="scroll-mt-24"
            id="sharing"
          >
            <SectionHeading
              description="Patient-controlled access for care teams."
              id="sharing-title"
              title="Share with doctor"
            />
            <Card className="p-4 sm:p-5">
              <DashboardEmptyState
                description="Authorized sharing is not connected, so access cannot be listed or changed here."
                icon={Share2}
                title="Sharing tools are not enabled"
                action={
                  <Button
                    leftIcon={<Share2 aria-hidden="true" size={15} />}
                    onClick={() => setActiveNotice('sharing')}
                    size="sm"
                    variant="outline"
                  >
                    Sharing unavailable
                  </Button>
                }
              />
            </Card>
          </section>
        </div>

        <div className="grid gap-7 xl:grid-cols-2">
          <section
            aria-labelledby="profile-title"
            className="scroll-mt-24"
            id="profile"
          >
            <SectionHeading
              description="Information from your authenticated account."
              id="profile-title"
              title="My profile"
            />
            <Card className="p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-800">
                  <UserRound aria-hidden="true" size={21} />
                </span>
                <dl className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                      Name
                    </dt>
                    <dd className="mt-1 break-words text-sm font-medium text-brand-950">
                      {account?.profile?.full_name || 'Not provided'}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                      Email
                    </dt>
                    <dd className="mt-1 break-all text-sm font-medium text-brand-950">
                      {user?.email || 'Unavailable'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                      Account type
                    </dt>
                    <dd className="mt-1 text-sm font-medium capitalize text-brand-950">
                      {account?.profile?.role || 'Patient'}
                    </dd>
                  </div>
                </dl>
              </div>
            </Card>
          </section>

          <section
            aria-labelledby="settings-title"
            className="scroll-mt-24"
            id="settings"
          >
            <SectionHeading
              description="Your account and session."
              id="settings-title"
              title="Settings"
            />
            <Card className="flex items-start gap-4 p-5 sm:p-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-page text-brand-700">
                <Activity aria-hidden="true" size={21} />
              </span>
              <div>
                <p className="text-sm font-semibold text-brand-950">
                  Account preferences are not available yet
                </p>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Your sign-in is managed securely through Medora AI. Use the
                  Sign out control to end this session.
                </p>
              </div>
            </Card>
          </section>
        </div>
      </div>

      <Modal
        description={actionNotices[activeNotice]?.description}
        onClose={() => setActiveNotice('')}
        open={Boolean(activeNotice)}
        title={actionNotices[activeNotice]?.title ?? 'Feature unavailable'}
      >
        <div className="flex justify-end">
          <Button onClick={() => setActiveNotice('')}>Understood</Button>
        </div>
      </Modal>
    </PatientDashboardLayout>
  )
}

export default PatientHomePage
