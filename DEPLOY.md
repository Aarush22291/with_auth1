# Deploying Yuvkriti to Vercel (free)

Your Supabase database is already set up and working (project
`jprvzeuuwrcvxocjculo`, tables created, seed data loaded). This guide covers
getting the website live on Vercel's free tier.

---

## 1. Push this code to GitHub

You already have a GitHub account and a repo. Use that same repo (or make a
fresh one if you'd rather start clean):

1. Go to your repo's page on GitHub (e.g. `https://github.com/YOUR_USERNAME/yuvkriti`)
2. If it has old/broken files in it, easiest is to delete the repo and make a
   new one: repo page -> **Settings** -> scroll to bottom -> **Delete this
   repository**. Then go to **https://github.com/new** and create it fresh.
3. Upload these files: open the unzipped `yuvkriti` folder on your computer,
   go **inside** it (so you see `src`, `package.json`, etc. directly), select
   everything inside with Ctrl+A / Cmd+A, and drag that selection onto
   GitHub's "uploading an existing file" page.
4. **Double check `package.json` shows up at the top level of the repo file
   list** -- not nested inside another folder. If it's nested, the upload
   went in wrong; redo step 3, making sure you select the *contents* of the
   folder, not the folder itself.
5. Make sure there is **no `.env` file** in the uploaded list (only
   `.env.example` is fine).
6. Commit.

---

## 2. Create a Vercel account

1. Go to **https://vercel.com/signup**
2. Sign up with **"Continue with GitHub"** -- this is the easiest option
   since it connects your GitHub automatically.

---

## 3. Import your project

1. On the Vercel dashboard, click **"Add New..."** -> **"Project"**
2. Find your `yuvkriti` repo in the list and click **"Import"**
3. Vercel will auto-detect the framework settings -- you shouldn't need to
   change build/output settings, but if it asks, set:
   - **Build Command**: `npm run build` (default is usually fine)
   - **Output Directory**: leave as detected/blank
4. Before clicking Deploy, find **"Environment Variables"** on this same
   screen and add these 4 (copy exactly):

| Name | Value |
|---|---|
| `SUPABASE_URL` | `https://jprvzeuuwrcvxocjculo.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_J_4cSTrSuQdo-XhSQpjZNA_wqQ_rm0t` |
| `VITE_SUPABASE_URL` | `https://jprvzeuuwrcvxocjculo.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_J_4cSTrSuQdo-XhSQpjZNA_wqQ_rm0t` |

5. Click **"Deploy"**

Wait 1-3 minutes. Vercel will give you a live URL like
`https://yuvkriti.vercel.app` -- open it, your site should be live with
working Supabase data (Recent Drives section should show 2 entries).

---

## If the build fails

Vercel shows a clear build log with the actual error message (much clearer
than Cloudflare's logs were). Copy the error text and bring it back -- I'll
tell you exactly what to fix.

---

## Updating the site later

1. Edit files (or ask me to) -> push the change to your GitHub repo
2. Vercel automatically detects the push and redeploys within ~1 minute
3. No manual redeploy step needed -- this is fully automatic on Vercel,
   unlike the two-step build/deploy command setup we fought with on
   Cloudflare.

---

## Setting up the Admin page (add/edit drives from the website)

The site now has an admin page at `/admin` (e.g.
`https://yuvkriti.vercel.app/admin`) where you can add, edit, and delete
"drives" without touching Supabase directly. Nobody has admin access yet --
follow these one-time steps to make yourself an admin.

### Step 1 — Create your admin login

1. Go to your Supabase dashboard -> **Authentication** (left sidebar) ->
   **Users**
2. Click **"Add user"** -> **"Create new user"**
3. Enter an email and password you'll remember -- this is what you'll use
   to log into `/admin`
4. **Important**: toggle **"Auto Confirm User"** to ON before saving (if
   shown), so you don't need to click an email confirmation link
5. Click **"Create user"**

### Step 2 — Grant yourself admin access

1. In Supabase, go to **SQL Editor** -> **New query**
2. Paste this in, replacing the email with the exact one you just used:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'
from auth.users
where email = 'YOUR_ADMIN_EMAIL_HERE'
on conflict (user_id, role) do nothing;
```

3. Click **Run**. You should see "Success."

### Step 3 — Log in

1. Go to `https://YOUR-SITE.vercel.app/admin/login`
2. Sign in with the email + password from Step 1
3. You'll land on `/admin` with a list of drives, an "+ Add drive" button,
   and Edit/Delete on each existing one

If you ever need a second admin (e.g. a co-organizer), repeat Steps 1-2 with
their email.

---

## What's still NOT wired up

- **Donations** aren't connected to a real payment processor yet -- the
  Donate page shows a UPI QR code once you set `upiId` in
  `src/content/site.ts`, but there's no card/netbanking checkout.
