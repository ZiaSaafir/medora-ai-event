function SupabaseSetupNotice({ detail }) {
  return (
    <div
      className="rounded-control border border-warning-800/20 bg-warning-50 p-4 text-sm leading-6 text-warning-800"
      role="status"
    >
      <h2 className="font-semibold">Supabase setup required</h2>
      <p className="mt-1">
        Set <code>VITE_SUPABASE_URL</code> and{' '}
        <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in <code>.env.local</code>,
        enable Email/Password sign-in, apply the database migration, then
        restart the development server.
      </p>
      {detail && <p className="mt-2">{detail}</p>}
    </div>
  )
}

export default SupabaseSetupNotice
