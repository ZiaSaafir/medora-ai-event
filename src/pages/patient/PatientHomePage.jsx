import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Clock3,
  Download,
  FileText,
  HeartPulse,
  History,
  LockKeyhole,
  LoaderCircle,
  Share2,
  Sparkles,
  Upload,
  UserRound,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
} from '../../components/common/index.js'
import DashboardEmptyState from '../../components/dashboard/DashboardEmptyState.jsx'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard.jsx'
import PatientDashboardLayout from '../../components/layout/PatientDashboardLayout.jsx'
import useAuth from '../../hooks/useAuth.js'

const actionNotices = {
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

const activityLabels = {
  access_granted: 'Doctor access granted',
  access_revoked: 'Doctor access revoked',
  access_updated: 'Doctor access permissions updated',
  record_created: 'Medical record added',
  record_updated: 'Medical record details updated',
  summary_created: 'AI summary created',
}

function errorMessage(error, fallback) {
  return error instanceof Error ? error.message : fallback
}

function formatActivityDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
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
  const [records, setRecords] = useState([])
  const [recordCount, setRecordCount] = useState(null)
  const [recordsLoading, setRecordsLoading] = useState(true)
  const [recordsError, setRecordsError] = useState('')
  const [activityEvents, setActivityEvents] = useState([])
  const [activityLoading, setActivityLoading] = useState(true)
  const [activityError, setActivityError] = useState('')
  const [recordTitle, setRecordTitle] = useState('')
  const [recordType, setRecordType] = useState('other')
  const [documentDate, setDocumentDate] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [linkingRecordId, setLinkingRecordId] = useState('')
  const [recordLinks, setRecordLinks] = useState({})
  const [linkError, setLinkError] = useState('')
  const uploadFormRef = useRef(null)
  const displayName =
    account?.profile?.full_name?.trim() || user?.email || 'Patient'

  useEffect(() => {
    let active = true

    import('../../services/medicalRecordsService.js')
      .then((service) => {
        if (!active) return

        service
          .listMyMedicalRecords()
          .then(({ records: nextRecords, totalCount }) => {
            if (!active) return
            setRecords(nextRecords)
            setRecordCount(totalCount)
            setRecordsError('')
          })
          .catch((error) => {
            if (active) {
              setRecordsError(
                errorMessage(error, 'Medical records could not be loaded.'),
              )
            }
          })
          .finally(() => {
            if (active) setRecordsLoading(false)
          })

        service
          .listMyAuditEvents()
          .then((events) => {
            if (!active) return
            setActivityEvents(events)
            setActivityError('')
          })
          .catch((error) => {
            if (active) {
              setActivityError(
                errorMessage(error, 'Recent activity could not be loaded.'),
              )
            }
          })
          .finally(() => {
            if (active) setActivityLoading(false)
          })
      })
      .catch((error) => {
        if (!active) return
        setRecordsError(
          errorMessage(error, 'Medical records could not be loaded.'),
        )
        setActivityError(
          errorMessage(error, 'Recent activity could not be loaded.'),
        )
        setRecordsLoading(false)
        setActivityLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleUpload(event) {
    event.preventDefault()
    setUploadError('')

    if (!selectedFile) {
      setUploadError('Choose a PDF, JPEG, or PNG document to upload.')
      return
    }

    setUploading(true)
    try {
      const { listMyAuditEvents, uploadMedicalRecord } = await import(
        '../../services/medicalRecordsService.js'
      )
      const newRecord = await uploadMedicalRecord({
        documentDate,
        file: selectedFile,
        recordType,
        title: recordTitle,
      })
      setRecords((current) => [newRecord, ...current].slice(0, 5))
      setRecordCount((current) => (current ?? 0) + 1)
      setRecordTitle('')
      setRecordType('other')
      setDocumentDate('')
      setSelectedFile(null)
      uploadFormRef.current?.reset()

      try {
        setActivityEvents(await listMyAuditEvents())
        setActivityError('')
      } catch (error) {
        setActivityError(
          errorMessage(error, 'Recent activity could not be refreshed.'),
        )
      }
    } catch (error) {
      setUploadError(errorMessage(error, 'The medical record could not be uploaded.'))
    } finally {
      setUploading(false)
    }
  }

  async function handleGetRecordLink(record) {
    setLinkError('')
    setLinkingRecordId(record.id)
    try {
      const { createMedicalRecordLink } = await import(
        '../../services/medicalRecordsService.js'
      )
      const signedUrl = await createMedicalRecordLink(record.storage_path)
      setRecordLinks((current) => ({ ...current, [record.id]: signedUrl }))
    } catch (error) {
      setLinkError(errorMessage(error, 'The secure file link could not be created.'))
    } finally {
      setLinkingRecordId('')
    }
  }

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
            Medical records and account activity are loaded from your signed-in
            Supabase account. AI summaries and doctor sharing are not connected
            yet. No sample patient data is displayed.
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
              href="#upload"
              leftIcon={<Upload aria-hidden="true" size={17} />}
              onClick={() => setActiveSection('upload')}
            >
              Upload Medical Record
            </Button>
            <Button
              href="#history"
              leftIcon={<History aria-hidden="true" size={17} />}
              onClick={() => setActiveSection('records')}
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

        <section
          aria-label="Record overview"
          className="grid gap-4 sm:grid-cols-2"
        >
          <DashboardStatCard
            detail={
              recordsError
                ? 'Unable to load your document count'
                : recordsLoading
                  ? 'Loading your records'
                  : recordCount === 0
                    ? 'No records uploaded yet'
                    : 'From your authenticated account'
            }
            icon={FileText}
            label="Total uploaded documents"
            value={recordCount === null ? '—' : recordCount}
          />
          <DashboardStatCard
            detail="AI summary generation is not connected"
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
              description="Recent record and access changes."
              id="activity-title"
              title="Recent activity"
            />
            <Card className="p-4 sm:p-5">
              {activityError ? (
                <p
                  className="rounded-control border border-danger-700/20 bg-danger-50 px-4 py-3 text-sm text-danger-700"
                  role="alert"
                >
                  {activityError}
                </p>
              ) : activityLoading ? (
                <p
                  aria-live="polite"
                  className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted"
                  role="status"
                >
                  <LoaderCircle
                    aria-hidden="true"
                    className="animate-spin"
                    size={18}
                  />
                  Loading account activity…
                </p>
              ) : activityEvents.length === 0 ? (
                <DashboardEmptyState
                  description="No record or access changes have been recorded for your account yet."
                  icon={Clock3}
                  title="No recent activity"
                />
              ) : (
                <ul className="divide-y divide-border">
                  {activityEvents.map((event) => (
                    <li
                      className="flex items-start gap-3 py-4 first:pt-1 last:pb-1"
                      key={event.id}
                    >
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-800">
                        <Activity aria-hidden="true" size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-brand-950">
                          {activityLabels[event.event_type] ??
                            'Account activity'}
                        </p>
                        <time
                          className="mt-1 block text-xs text-subtle"
                          dateTime={event.created_at}
                        >
                          {formatActivityDate(event.created_at)}
                        </time>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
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
              {recordsError ? (
                <p
                  className="rounded-control border border-danger-700/20 bg-danger-50 px-4 py-3 text-sm text-danger-700"
                  role="alert"
                >
                  {recordsError}
                </p>
              ) : recordsLoading ? (
                <p
                  aria-live="polite"
                  className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted"
                  role="status"
                >
                  <LoaderCircle
                    aria-hidden="true"
                    className="animate-spin"
                    size={18}
                  />
                  Loading your medical records…
                </p>
              ) : records.length === 0 ? (
                <DashboardEmptyState
                  description="There are no documents in your authenticated account yet. This is a real empty result, not sample data."
                  icon={FileText}
                  title="No medical records uploaded"
                />
              ) : (
                <>
                  {linkError && (
                    <p
                      className="mb-4 rounded-control border border-danger-700/20 bg-danger-50 px-4 py-3 text-sm text-danger-700"
                      role="alert"
                    >
                      {linkError}
                    </p>
                  )}
                  <ul className="divide-y divide-border">
                    {records.map((record) => (
                      <li
                        className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                        key={record.id}
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-800">
                            <FileText aria-hidden="true" size={19} />
                          </span>
                          <div className="min-w-0">
                            <p className="break-words text-sm font-semibold text-brand-950">
                              {record.title}
                            </p>
                            <p className="mt-1 text-xs capitalize text-muted">
                              {record.record_type.replaceAll('_', ' ')}
                              {record.document_date
                                ? ` · ${record.document_date}`
                                : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 pl-13 sm:pl-0">
                          {recordLinks[record.id] ? (
                            <a
                              className="text-sm font-medium text-brand-700 underline decoration-brand-700/40 underline-offset-4 hover:text-brand-900 focus-visible:rounded-sm"
                              href={recordLinks[record.id]}
                              rel="noreferrer"
                              target="_blank"
                            >
                              Open secure link
                            </a>
                          ) : (
                            <Button
                              leftIcon={<Download aria-hidden="true" size={15} />}
                              loading={linkingRecordId === record.id}
                              onClick={() => void handleGetRecordLink(record)}
                              size="sm"
                              variant="outline"
                            >
                              Get secure link
                            </Button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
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
              <p className="mb-5 text-sm leading-6 text-muted">
                Upload a PDF, JPEG, or PNG to your private Supabase Storage
                bucket. Only your authenticated account can access the file;
                doctor sharing is not available in the dashboard yet.
              </p>
              <form
                className="grid gap-4 sm:grid-cols-2"
                onSubmit={handleUpload}
                ref={uploadFormRef}
              >
                <Input
                  autoComplete="off"
                  disabled={uploading}
                  label="Document title"
                  maxLength={200}
                  name="title"
                  onChange={(event) => setRecordTitle(event.target.value)}
                  placeholder="Enter a title for this document"
                  required
                  value={recordTitle}
                  wrapperClassName="sm:col-span-2"
                />
                <div>
                  <label
                    className="mb-1.5 block text-sm font-medium text-foreground"
                    htmlFor="record-type"
                  >
                    Record type
                  </label>
                  <select
                    className="min-h-11 w-full rounded-control border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1"
                    disabled={uploading}
                    id="record-type"
                    onChange={(event) => setRecordType(event.target.value)}
                    value={recordType}
                  >
                    <option value="lab_result">Lab result</option>
                    <option value="imaging">Imaging</option>
                    <option value="prescription">Prescription</option>
                    <option value="visit_note">Visit note</option>
                    <option value="discharge_summary">Discharge summary</option>
                    <option value="vaccination">Vaccination</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <Input
                  disabled={uploading}
                  label="Document date (optional)"
                  name="document-date"
                  onChange={(event) => setDocumentDate(event.target.value)}
                  type="date"
                  value={documentDate}
                />
                <Input
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  disabled={uploading}
                  hint="PDF, JPEG, or PNG. Files are stored privately."
                  label="Choose a document"
                  name="file"
                  onChange={(event) =>
                    setSelectedFile(event.target.files?.[0] ?? null)
                  }
                  required
                  type="file"
                  wrapperClassName="sm:col-span-2"
                />
                {uploadError && (
                  <p
                    className="rounded-control border border-danger-700/20 bg-danger-50 px-4 py-3 text-sm text-danger-700 sm:col-span-2"
                    role="alert"
                  >
                    {uploadError}
                  </p>
                )}
                <div className="sm:col-span-2">
                  <Button
                    leftIcon={<Upload aria-hidden="true" size={16} />}
                    loading={uploading}
                    type="submit"
                  >
                    Upload Medical Record
                  </Button>
                </div>
              </form>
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
