# Medora AI

Medora AI is an AI-powered personal medical records management platform. This repository contains the initial frontend foundation; patient and doctor workflows, authentication, storage, and AI integrations have not been implemented.

## Technology

- **React 19** builds the user interface.
- **Vite 8** provides the development server and production build.
- **Tailwind CSS 4** styles the app through its official Vite plugin.
- **React Router 7** provides client-side routing.
- **Lucide React** supplies the icon set.
- **ESLint 10** checks JavaScript and React Hooks usage.

Supabase and Groq are not connected yet. No authentication or backend behavior is mocked.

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

Fill in the Supabase URL and publishable/anon key in `.env.local` when a Supabase project is configured. The anon key is intended for browser use only when database policies (RLS) are correctly configured; never use a service-role key in the frontend.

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
    auth/
    patient/
    doctor/
  layouts/
  services/
  context/
  hooks/
  utils/
  constants/
  App.jsx
  main.jsx
  index.css
```
