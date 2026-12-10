# Medora AI

Medora AI is an AI-powered personal medical records management platform. This repository contains a responsive public landing page, Supabase email/password authentication, a patient dashboard, and a private medical-record upload/list flow. AI generation and patient-to-doctor sharing are not yet connected to the frontend.

## Technology

- **React 19** builds the user interface.
- **Vite 8** provides the development server and production build.
- **Tailwind CSS 4** styles the app through its official Vite plugin.
- **React Router 7** provides client-side routing.
- **Lucide React** supplies the icon set.
- **Supabase Auth** provides email/password registration and sign-in after project configuration.
- **ESLint 10** checks JavaScript and React Hooks usage.

Groq is not connected. Authentication is not mocked. Role redirects use a profile returned by Supabase; protected pages are only a UI layer and do not replace backend RLS policies for future medical data.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

```sh
npm install
cp .env.example .env.local
npm run dev
```

Vite prints the local development URL after the server starts.

## Available commands

```sh
npm run dev      # Start the development server
npm run lint     # Run ESLint
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build locally
```

## Environment and secret handling

1. Create a Supabase project and enable **Email** under Authentication providers. Keep email confirmation enabled and set the password minimum to at least 8 characters.
2. Set the project **Site URL** and add local and production auth redirect URLs (for example `http://localhost:5173/login` and `https://your-domain.example/login`) to the redirect allow-list.
3. Copy `.env.example` to `.env.local`, then set the project URL and browser-safe publishable key. Restart Vite after editing environment variables.
4. Apply the migrations in filename order. In the SQL Editor, run `20261210121500_auth_roles.sql`, `20261210130000_patient_health_schema.sql`, then `20261210131500_patient_health_rls.sql`. With the Supabase CLI, link the project and run `supabase db push`.

The Supabase publishable key is intended for browser use with RLS enabled. Never put a secret/service-role key in frontend code or a `VITE_` variable. The Supabase SDK persists the auth session; the app verifies the user with `auth.getUser()` and reads the role from the RLS-protected `profiles` table. It never trusts a locally stored role or user metadata as the authorization source.

New profiles are always created as `patient`. Choosing Doctor at registration only creates a pending verification request and an unverified doctor profile; it does not grant doctor permissions. Verify the doctor outside the app, then use a trusted administrator session in the Supabase SQL Editor to approve the request and profile role:

```sql
begin;

update public.doctor_access_requests
set status = 'approved', reviewed_at = now()
where user_id = '<verified-user-uuid>' and status = 'pending';

update public.doctor_profiles
set verification_status = 'verified', verified_at = now()
where user_id = '<verified-user-uuid>'
  and verification_status = 'pending';

update public.profiles
set role = 'doctor', doctor_verified_at = now()
where id = '<verified-user-uuid>' and role = 'patient';

commit;
```

Only a trusted administrator should run this process after completing the separate verification checks. Authenticated users have read-only access to their own profile, doctor request, and doctor profile; they cannot update roles, verification status, or request status. Route guards are for user experience, not authorization.

## Database and access control

The database migrations provide these relationships:

- `profiles` is the identity row linked to `auth.users`; `patient_profiles` and `doctor_profiles` are one-to-one role-specific extensions. Names and email remain in the existing identity/profile tables rather than being duplicated.
- `medical_records` belongs to one patient profile and records the uploader and private Storage object path. The file object is stored in the private `medora-medical-records` bucket.
- `medical_summaries` belongs to a patient. `medical_summary_sources` links each summary to one or more source records and uses composite foreign keys to prevent cross-patient references.
- `patient_doctor_access` stores patient-created grants with separate record, summary, and original-file permissions, optional expiry, and revocation timestamps. Only verified doctors with an active matching grant can read the authorized data.
- `access_audit_logs` records record/summary creation or update and access-grant creation, update, and revocation. Read/download events are not emitted by PostgreSQL RLS itself; route those operations through an authenticated Edge Function if a complete read audit trail is required.

RLS is enabled on all medical and access tables. Patients can read their own data and upload/update limited record metadata; clients cannot write AI summaries or audit rows, delete medical records, or change doctor verification. Doctor access fails closed unless both the trusted profile role and doctor-profile verification state are verified. No public medical-data policy is created. Storage has its own policies; a database table policy alone does not protect file objects.

The patient dashboard's record list and upload flow use these tables and the private Storage bucket. AI generation and doctor-sharing controls are not yet connected to frontend workflows. Summary creation should run in trusted server-side code; never expose the Supabase service-role key in the browser.

## RLS verification scenarios

Use synthetic accounts and files only. Follow the setup and expected results in [`supabase/tests/rls-access-scenarios.md`](./supabase/tests/rls-access-scenarios.md) before enabling real patient information.

The Groq API key is a secret. Do not put it in frontend source or any `VITE_` variable. When AI functionality is added, configure it as a Supabase Edge Function secret (for example, with `supabase secrets set GROQ_API_KEY=...`) and call Groq only from server-side code. Do not commit `.env.local`.

## Project structure

```text
src/
  assets/
  components/
    common/
    layout/
    dashboard/
  pages/
    public/
    auth/       # LoginPage.jsx, RegisterPage.jsx
    patient/    # PatientHomePage.jsx
    doctor/     # DoctorHomePage.jsx, DoctorPendingPage.jsx
  layouts/
  services/     # supabaseClient.js, authService.js
  context/      # AuthContext.jsx
  hooks/
  utils/
  constants/
  App.jsx
  main.jsx
  index.css
supabase/
  migrations/
  tests/
```

## Design system

Global color, typography, radius, shadow, and motion tokens live in `src/index.css`. Reusable UI primitives are exported from `src/components/common/`: `Button`, `Card` and its composition parts, `Input`, `Badge`, and `Modal`. Import from that directory's `index.js` barrel. The components use native semantics, visible keyboard focus, readable contrast, and reduced-motion preferences.

The public landing page includes in-page section navigation. Login and Get Started open Supabase-backed forms when environment configuration is present; otherwise the pages show setup instructions. Patient, pending-doctor, and verified-doctor routes are protected by authenticated profile state.
# medora-ai-event
