# FINDIT 2.0

FINDIT is a campus lost-and-found application with a React/TypeScript frontend, Supabase integration, and a standalone C matching engine.

## Run the app locally

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. If Supabase is not configured, the sign-in page offers **Continue as demo student**. No email or password is needed for the demo. Demo reports and the demo session are stored only in this browser; they are not sent to Supabase or visible to other users.

To clear demo data, sign out and clear this site's local storage in your browser.

## Connect Supabase

1. Create a Supabase project and configure its Authentication provider.
2. Copy `frontend/.env.example` to `frontend/.env.local`.
3. Replace the example values with the project's URL and public anon key from **Project Settings → API**.
4. Create a user using Supabase Authentication, then restart the Vite server and sign in with that user's email and password.
5. Apply the database schema and configure the required Row Level Security policies before using real student data.

Never put a Supabase service-role key in the frontend.

## C engine

The C sources and matching test are in `c_engine/`. A C compiler and Make are required to build them. See `c_engine/Makefile` for the available targets.
