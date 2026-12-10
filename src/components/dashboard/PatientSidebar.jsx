import {
  Activity,
  FileText,
  HeartPulse,
  Settings,
  Share2,
  Sparkles,
  Upload,
  UserRound,
  ShieldPlus,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const navigationItems = [
  { icon: Activity, id: 'overview', label: 'Overview' },
  { icon: FileText, id: 'records', label: 'My Medical Records' },
  { icon: Upload, id: 'upload', label: 'Upload Documents' },
  { icon: Sparkles, id: 'summaries', label: 'AI Summaries' },
  { icon: Share2, id: 'sharing', label: 'Share With Doctor' },
  { icon: UserRound, id: 'profile', label: 'My Profile' },
  { icon: Settings, id: 'settings', label: 'Settings' },
]

function PatientSidebar({ activeSection, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <Link
        aria-label="Medora AI home"
        className="inline-flex w-fit items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        onClick={() => onNavigate?.('overview')}
        to="/"
      >
        <span className="flex size-9 items-center justify-center rounded-xl bg-brand-800 text-white">
          <ShieldPlus aria-hidden="true" size={20} />
        </span>
        <span className="text-base font-semibold tracking-tight text-brand-950">
          Medora <span className="text-accent-700">AI</span>
        </span>
      </Link>

      <div className="mt-9">
        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle">
          Patient workspace
        </p>
        <nav aria-label="Patient dashboard">
          <ul className="space-y-1">
            {navigationItems.map(({ icon: Icon, id, label }) => {
              const isActive = activeSection === id

              return (
                <li key={id}>
                  <a
                    aria-current={isActive ? 'location' : undefined}
                    className={[
                      'flex min-h-11 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2',
                      isActive
                        ? 'bg-accent-50 text-accent-800'
                        : 'text-muted hover:bg-page hover:text-brand-950',
                    ].join(' ')}
                    href={`#${id}`}
                    onClick={() => onNavigate?.(id)}
                  >
                    <Icon aria-hidden="true" size={18} />
                    <span>{label}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      <div className="mt-auto rounded-card border border-border bg-page p-4">
        <div className="flex size-9 items-center justify-center rounded-xl bg-white text-accent-800 shadow-sm">
          <HeartPulse aria-hidden="true" size={19} />
        </div>
        <p className="mt-3 text-sm font-semibold text-brand-950">
          Your health, your control
        </p>
        <p className="mt-1 text-xs leading-5 text-muted">
          Sharing tools will appear here when securely connected.
        </p>
      </div>
    </div>
  )
}

export default PatientSidebar
