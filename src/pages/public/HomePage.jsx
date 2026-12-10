import { useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Check,
  FileText,
  HeartPulse,
  History,
  LockKeyhole,
  Menu,
  Share2,
  ShieldCheck,
  ShieldPlus,
  Sparkles,
  Upload,
  UserRound,
  X,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
} from '../../components/common/index.js'

const navigation = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
]

const features = [
  {
    icon: FileText,
    title: 'Digital Medical Records',
    description:
      'Keep reports and documents together in one organized place, ready to review when you need them.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Summaries',
    description:
      'Get plain-language summaries designed to help you understand report details and prepare questions for your clinician.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Doctor Sharing',
    description:
      'Choose which records to share with authorized doctors. Sharing is intended to stay under your control.',
  },
  {
    icon: History,
    title: 'Organized Medical History',
    description:
      'Bring visits, reports and important dates into a clear timeline that is easier to follow.',
  },
]

const steps = [
  {
    icon: UserRound,
    title: 'Create your account',
    description: 'Set up a personal space for your health records.',
  },
  {
    icon: Upload,
    title: 'Upload medical records',
    description: 'Add reports and documents you want to keep organized.',
  },
  {
    icon: Sparkles,
    title: 'Generate AI summaries',
    description: 'Review clear summaries alongside the original documents.',
  },
  {
    icon: Share2,
    title: 'Share with authorized doctors',
    description: 'Choose what to share and who can access it.',
  },
]

const workspaceItems = [
  {
    icon: FileText,
    label: 'Medical records',
    description: 'Your documents, together',
  },
  {
    icon: Sparkles,
    label: 'Report summaries',
    description: 'Helpful context, at a glance',
  },
  {
    icon: Share2,
    label: 'Sharing permissions',
    description: 'You choose what to share',
  },
]

function Brand({ onClick }) {
  return (
    <a
      aria-label="Medora AI home"
      className="inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      href="#home"
      onClick={onClick}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-brand-800 text-white shadow-sm">
        <ShieldPlus aria-hidden="true" size={22} />
      </span>
      <span className="text-lg font-semibold tracking-tight text-brand-950">
        Medora <span className="text-accent-700">AI</span>
      </span>
    </a>
  )
}

function SectionHeading({
  description,
  centered = false,
  eyebrow,
  id,
  title,
}) {
  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent-800">
        {eyebrow}
      </p>
      <h2
        className="mt-3 text-3xl font-semibold tracking-tight text-brand-950 sm:text-4xl"
        id={id}
      >
        {title}
      </h2>
      <p className="mt-4 text-base leading-7 text-muted sm:text-lg sm:leading-8">
        {description}
      </p>
    </div>
  )
}

function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleMenuKeyDown(event) {
    if (event.key === 'Escape' && menuOpen) {
      closeMenu()
      menuButtonRef.current?.focus()
    }
  }

  function handleNavigationClick(event) {
    if (event.target.closest('a')) closeMenu()
  }

  return (
    <div className="min-h-screen overflow-hidden bg-page">
      <a
        className="sr-only z-50 rounded-control bg-surface px-4 py-2 text-brand-800 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        href="#main-content"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/95 backdrop-blur">
        <div
          className="relative mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"
          onKeyDown={handleMenuKeyDown}
        >
          <Brand onClick={closeMenu} />

          <nav
            aria-label="Main navigation"
            className={`${menuOpen ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-1 border-b border-border bg-surface p-4 shadow-card md:static md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
            id="main-navigation"
            onClick={handleNavigationClick}
          >
            {navigation.map(({ href, label }) => (
              <a
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-page hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 md:px-0 md:py-2 md:hover:bg-transparent"
                href={href}
                key={href}
              >
                {label}
              </a>
            ))}

            <div className="mt-2 grid grid-cols-2 gap-3 border-t border-border pt-4 md:hidden">
              <Button href="/login" onClick={closeMenu} variant="outline">
                Log in
              </Button>
              <Button href="/register" onClick={closeMenu}>
                Get Started
              </Button>
            </div>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Button href="/login" size="sm" variant="ghost">
              Log in
            </Button>
            <Button
              href="/register"
              rightIcon={<ArrowRight aria-hidden="true" size={16} />}
              size="sm"
            >
              Get Started
            </Button>
          </div>

          <Button
            aria-controls="main-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            ref={menuButtonRef}
            size="icon"
            variant="ghost"
          >
            {menuOpen ? (
              <X aria-hidden="true" size={20} />
            ) : (
              <Menu aria-hidden="true" size={20} />
            )}
          </Button>
        </div>
      </header>

      <main id="main-content">
        <section
          aria-labelledby="hero-title"
          className="relative isolate scroll-mt-24"
          id="home"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-36 top-12 -z-10 size-[34rem] rounded-full bg-accent-50 blur-3xl"
          />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:px-10 lg:py-24">
            <div className="max-w-2xl">
              <Badge className="border border-accent-100 bg-surface shadow-sm" dot variant="info">
                A thoughtful home for your health records
              </Badge>
              <h1
                className="mt-6 text-4xl font-semibold leading-[1.12] tracking-tight text-brand-950 sm:text-5xl lg:text-[3.5rem]"
                id="hero-title"
              >
                Your Medical History. Organized. Understood.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
                One secure place for your medical records, intelligent summaries
                and authorized healthcare sharing.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  href="/register"
                  rightIcon={<ArrowRight aria-hidden="true" size={17} />}
                  size="lg"
                >
                  Get Started
                </Button>
                <Button
                  href="#features"
                  leftIcon={<ArrowDown aria-hidden="true" size={17} />}
                  size="lg"
                  variant="outline"
                >
                  Explore Features
                </Button>
              </div>
              <p className="mt-5 max-w-lg text-sm leading-6 text-subtle">
                Uploads, AI summaries and sharing are not available yet.
                Account sign-up requires Supabase configuration.
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
              <div
                aria-hidden="true"
                className="absolute -left-7 top-16 size-28 rounded-full bg-accent-100/70 blur-2xl sm:-left-10"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-8 -right-5 size-36 rounded-full bg-sky-100 blur-2xl"
              />
              <Card
                aria-label="Illustration of the planned Medora AI health workspace"
                className="relative overflow-hidden border-brand-100 p-5 sm:p-7"
              >
                <div className="flex items-center justify-between border-b border-border pb-5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-brand-800 text-white">
                      <HeartPulse aria-hidden="true" size={20} />
                    </span>
                    <div>
                      <p className="font-semibold text-brand-950">
                        Your health workspace
                      </p>
                      <p className="mt-0.5 text-xs text-subtle">
                        A concept preview
                      </p>
                    </div>
                  </div>
                  <Badge variant="neutral">Planned</Badge>
                </div>

                <div className="mt-6 rounded-card bg-page p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-brand-950">
                        Your records, in one place
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted">
                        A clear view of the information you choose to keep.
                      </p>
                    </div>
                    <span className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-white text-accent-800 shadow-sm sm:flex">
                      <ShieldCheck aria-hidden="true" size={20} />
                    </span>
                  </div>
                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-brand-700 to-accent-700" />
                  </div>
                  <div className="mt-2 flex justify-between text-[11px] text-subtle">
                    <span>Organized</span>
                    <span>On your terms</span>
                  </div>
                </div>

                <ul className="mt-3 divide-y divide-border">
                  {workspaceItems.map(({ description, icon: Icon, label }) => (
                    <li className="flex items-center gap-3 py-4" key={label}>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-800">
                        <Icon aria-hidden="true" size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-brand-950">
                          {label}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {description}
                        </p>
                      </div>
                      <Check
                        aria-hidden="true"
                        className="shrink-0 text-accent-700"
                        size={17}
                      />
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="features-title"
          className="scroll-mt-24 border-y border-border bg-surface py-20 sm:py-24"
          id="features"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <SectionHeading
              centered
              description="Tools designed to make personal health information easier to organize, understand and share."
              eyebrow="The Medora approach"
              id="features-title"
              title="One clearer view of your health"
            />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
              {features.map(({ description, icon: Icon, title }) => (
                <Card className="h-full p-5 transition-shadow duration-200 hover:shadow-lg sm:p-6" key={title}>
                  <span className="flex size-11 items-center justify-center rounded-xl bg-accent-50 text-accent-800">
                    <Icon aria-hidden="true" size={21} />
                  </span>
                  <h3 className="mt-5 text-base font-semibold leading-6 text-brand-950">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    {description}
                  </p>
                </Card>
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-5 text-subtle">
              AI-generated summaries are intended as informational support, not
              a diagnosis or a substitute for advice from a qualified
              healthcare professional.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="how-title"
          className="scroll-mt-24 py-20 sm:py-24"
          id="how-it-works"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <SectionHeading
              centered
              description="The intended experience is straightforward and keeps your choices at the center."
              eyebrow="How it works"
              id="how-title"
              title="A simple path to a more organized history"
            />
            <ol className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
              {steps.map(({ description, icon: Icon, title }, index) => (
                <li key={title}>
                  <Card className="h-full p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-brand-800 text-white">
                        <Icon aria-hidden="true" size={20} />
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-accent-800">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-semibold leading-6 text-brand-950">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      {description}
                    </p>
                  </Card>
                </li>
              ))}
            </ol>
            <p className="mt-7 text-center text-sm text-subtle">
              Uploads, AI summaries and doctor sharing are not enabled in the
              current preview.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="security-title"
          className="scroll-mt-24 border-y border-brand-800 bg-brand-950 py-16 text-white sm:py-20"
          id="security"
        >
          <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 lg:px-10">
            <div>
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-teal-200">
                <LockKeyhole aria-hidden="true" size={23} />
              </span>
              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.12em] text-teal-200">
                Privacy by design
              </p>
              <h2
                className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
                id="security-title"
              >
                Your records. Your permission.
              </h2>
            </div>
            <div className="space-y-5">
              <p className="text-base leading-7 text-slate-200 sm:text-lg sm:leading-8">
                Medora AI is being designed so patients choose which records to
                share and which authorized doctors can access them. Clear
                consent and privacy controls are essential to that experience.
              </p>
              <div
                className="rounded-card border border-white/15 bg-white/5 p-4 text-sm leading-6 text-slate-200 sm:p-5"
                id="privacy"
              >
                This informational preview does not collect or store medical
                records. Account authentication is supported when Supabase is
                configured; uploads, AI processing and sharing are not
                available yet. Privacy and security controls for medical-data
                workflows must be completed and verified before those services
                launch.
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="about-title"
          className="scroll-mt-24 bg-surface py-20 sm:py-24"
          id="about"
        >
          <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-10">
            <SectionHeading
              description="Healthcare information can be difficult to keep together. Medora AI is being shaped around a simple idea: people should be able to organize their records and make informed choices about sharing them."
              eyebrow="About Medora AI"
              id="about-title"
              title="A calmer way to navigate your health information"
            />
            <Card className="flex items-start gap-4 p-5 sm:p-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-800">
                <HeartPulse aria-hidden="true" size={21} />
              </span>
              <div>
                <h3 className="font-semibold text-brand-950">
                  Built for clarity, not clinical decisions
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Medora AI is intended to support record organization and
                  understanding. It is not a medical provider and does not
                  replace professional care.
                </p>
              </div>
            </Card>
          </div>
        </section>

        <section
          aria-labelledby="account-access-title"
          className="scroll-mt-24 px-5 pb-20 sm:px-8 sm:pb-24 lg:px-10"
          id="account-access"
        >
          <div className="mx-auto max-w-7xl rounded-dialog bg-accent-50 px-6 py-10 text-center sm:px-10 sm:py-12">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent-800">
              Early preview
            </p>
            <h2
              className="mt-3 text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl"
              id="account-access-title"
            >
              Start with an account
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
              Email and password sign-in are available after Supabase is
              configured. Patient registration creates a patient account;
              doctor requests remain pending until an administrator verifies
              them.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                href="/register"
                rightIcon={<ArrowRight aria-hidden="true" size={17} />}
              >
                Create an account
              </Button>
              <Button href="/login" variant="outline">
                Log in
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr] lg:px-10">
          <div>
            <Brand />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
              A personal health-records platform in development, designed
              around clarity and patient choice.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-brand-950">Explore</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a className="text-muted hover:text-brand-800" href="#about">
                  About
                </a>
              </li>
              <li>
                <a className="text-muted hover:text-brand-800" href="#features">
                  Features
                </a>
              </li>
              <li>
                <a className="text-muted hover:text-brand-800" href="#how-it-works">
                  How It Works
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-brand-950">More</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a className="text-muted hover:text-brand-800" href="#contact">
                  Contact
                </a>
              </li>
              <li>
                <a className="text-muted hover:text-brand-800" href="#privacy">
                  Privacy
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs leading-5 text-subtle" id="contact">
              Contact details will be published when the product is closer to
              launch.
            </p>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-4 text-xs text-subtle sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <p>© {new Date().getFullYear()} Medora AI. Product preview.</p>
            <p>AI summaries are informational and not medical advice.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default HomePage
