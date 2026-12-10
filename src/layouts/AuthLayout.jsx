import { ShieldPlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../components/common/index.js'

function AuthLayout({ children, description, title }) {
  return (
    <main className="min-h-screen bg-page px-5 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-md">
        <Link
          className="mx-auto flex w-fit items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          to="/"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-brand-800 text-white">
            <ShieldPlus aria-hidden="true" size={22} />
          </span>
          <span className="text-lg font-semibold tracking-tight text-brand-950">
            Medora <span className="text-accent-700">AI</span>
          </span>
        </Link>

        <div className="mt-8 sm:mt-10">
          <Card className="p-6 sm:p-8">
            <div className="text-center">
              <h1 className="text-2xl font-semibold tracking-tight text-brand-950">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
            </div>
            <div className="mt-7">{children}</div>
          </Card>
          <p className="mt-6 text-center text-xs leading-5 text-subtle">
            Medora AI is not a medical provider. Do not enter urgent medical
            information here.
          </p>
        </div>
      </div>
    </main>
  )
}

export default AuthLayout
