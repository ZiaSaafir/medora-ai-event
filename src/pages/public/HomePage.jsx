import { FileText, HeartPulse, Share2, ShieldPlus } from 'lucide-react'

const plannedFeatures = [
  {
    icon: FileText,
    title: 'Organize your records',
    description: 'Bring your medical documents and history into one place.',
  },
  {
    icon: HeartPulse,
    title: 'Understand your history',
    description: 'Get clear summaries of reports to support informed care.',
  },
  {
    icon: Share2,
    title: 'Share on your terms',
    description: 'Choose which records to share with your care team.',
  },
]

function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-6 sm:px-10 lg:px-12">
        <header className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-teal-700 text-white">
            <ShieldPlus aria-hidden="true" size={22} />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            Medora <span className="text-teal-700">AI</span>
          </span>
        </header>

        <section className="grid flex-1 items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white px-3 py-1.5 text-xs font-medium text-teal-800 shadow-sm">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-teal-600" />
              MVP foundation · Work in progress
            </p>
            <h1 className="mt-7 max-w-xl text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Your health story, in one place.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              A clearer way to organize medical records, understand your history,
              and share information with the people involved in your care.
            </p>
            <p className="mt-8 text-sm text-slate-500">
              Product workflows are not available yet. This is the starting
              point for the Medora AI application.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.28)] sm:p-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Designed around your care
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Planned for a future release
                </p>
              </div>
              <HeartPulse aria-hidden="true" className="text-teal-700" size={22} />
            </div>

            <ul className="divide-y divide-slate-100">
              {plannedFeatures.map(({ description, icon: Icon, title }) => (
                <li className="flex gap-4 py-5 last:pb-1" key={title}>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
                    <Icon aria-hidden="true" size={19} />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      {title}
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <footer className="border-t border-slate-200 py-5 text-xs text-slate-500">
          Medora AI · Built with privacy and patient choice in mind
        </footer>
      </div>
    </main>
  )
}

export default HomePage
