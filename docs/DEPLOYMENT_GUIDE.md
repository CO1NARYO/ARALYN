# ARALYN – Deployment & Supabase Setup Guide

## Phase 1: Create & Configure Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project named **ARALYN-LMS**.
2. Open **SQL Editor** in the Supabase Dashboard and run the following scripts in order:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_rls_and_functions.sql`
   3. `supabase/migrations/003_storage_buckets.sql`
   4. `supabase/seed.sql` (adds demo courses, lessons, quizzes, and assignments)
3. Verify **Storage** buckets created:
   - `learning-materials` (private, 50 MB limit)
   - `assignment-submissions` (private, 25 MB limit)
4. (Optional) Upload sample PDF/PPTX files into `learning-materials` matching the paths in `seed.sql` (e.g., `sia101/SIA101_Module1_Integration_Overview.pdf`).
5. Under **Authentication → URL Configuration**:
   - Set **Site URL** to your production URL (e.g., `https://aralyn-lms.vercel.app`) or `http://localhost:5173` for local development.
   - Add both URLs to **Redirect URLs**.

## Phase 2: Local Development Setup

1. Copy `.env.example` to `.env`.
2. In Supabase **Project Settings → API**, copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **Publishable / anon public key** → `VITE_SUPABASE_ANON_KEY`
3. Run:
   ```bash
   npm install
   npm run dev
   ```

## Phase 3: Deploy Frontend to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [vercel.com](https://vercel.com).
3. Configure build settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variables in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy! `vercel.json` is already included to rewrite client-side routes to `index.html`.
6. Update Supabase **Authentication → URL Configuration** with your live Vercel URL and test registration, login, quiz submission, and assignment upload.
