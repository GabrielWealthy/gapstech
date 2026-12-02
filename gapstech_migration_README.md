# Moving Gapstech to a separate Supabase account

Source project: **we-portal-production** (`urzuivoyaejhqfitfnrz`)
What's moving: 3 tables — `gapstech_admins`, `gapstech_contact_messages`, `gapstech_projects` — plus their RLS policies, 6 rows of data, one storage image, and (optionally) the contact-notification trigger.

Because the destination is a **different Supabase account**, I can't drive it over this MCP connection. So I built a complete SQL file you run yourself in the new project. No database passwords pass through chat.

---

## Step 1 — Create the new project
In the **new Supabase account** → New project. Note its **Project Ref**, **URL**, and **anon key** (Settings → API).

## Step 2 — Run the schema + data
Open `gapstech_migration.sql`, paste it into the new project's **SQL Editor → New query → Run**.
It creates the 3 tables, enables RLS with the exact same policies, and inserts all 6 rows. Re-runnable (ON CONFLICT DO NOTHING). Verify with the counts at the bottom of the file (expect 1 project, 3 admins, 2 messages).

## Step 3 — Recreate the admin login accounts  ⚠️ required to log in
The policies match admins by **JWT email**, so there's no user-ID link to fix — but the accounts must exist in the new project's auth or no one can sign in.
New project → **Authentication → Users → Add user**, create these 3 (set a password for each, or send an invite):
- `info@wealthyentrepreneur.com`
- `gabriel@wealthyentrepreneur.com`
- `gabrielpius.gp@gmail.com`

## Step 4 — Storage image (1 file)
The one project row's `cover_image_url` still points at the **old** project's `gapstech-media` bucket:
`.../gapstech-media/1785877351827-Screenshot 2026-08-04 220003.png`
- New project → **Storage** → create a **public** bucket named `gapstech-media`.
- Download that image from the old bucket and upload it to the new one.
- Update the row:
  ```sql
  update public.gapstech_projects
     set cover_image_url = 'https://<NEW_REF>.supabase.co/storage/v1/object/public/gapstech-media/<filename>'
   where slug = 'intelligence-machine-ai';
  ```
- *(Shortcut: if you keep the old project alive and its bucket public, you can skip this — the old URL keeps working. Cleaner to re-host, though.)*

## Step 5 — Contact-form notification (optional)
The old DB has an AFTER-INSERT trigger that calls an Edge Function `gapstech-contact-notify` to email you on new messages. **That function's source is not in your repo** — it exists only in the old project. Options:
- **Don't need it?** Do nothing; the trigger block in the SQL is left commented out.
- **Want it?** Enable the `pg_net` extension in the new project, deploy a `gapstech-contact-notify` edge function there, then uncomment the trigger block at the bottom of the SQL and fill in the new ref + anon key. (You can grab the old function's code from the old project's Edge Functions in its dashboard.)

## Step 6 — Repoint the gapstech app
In the gapstech site's environment (`.env.local` locally, and your host's env — Vercel/Netlify/etc.):
```
NEXT_PUBLIC_SUPABASE_URL=https://<NEW_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<new anon key>
```
Redeploy. Test: load the portfolio (public reads the published project), submit a contact message, and log into `/admin/login` with one of the step-3 accounts.

## Step 7 — Clean up the old project (only after verifying)
Once the new site works end-to-end, drop the old copies from we-portal-production:
```sql
drop table if exists public.gapstech_contact_messages cascade;
drop table if exists public.gapstech_projects cascade;
drop table if exists public.gapstech_admins cascade;
drop function if exists public.gapstech_notify_new_contact_message();
-- and delete the old gapstech-media bucket in Storage
```

---

### On "two Supabase accounts on one Claude"
This MCP connector authorizes a single Supabase account at a time, so I can read the **source** here but can't operate the **destination** account. That's why steps 1–6 are yours to run. If you'd rather I drive the whole thing, the alternative is to keep the destination in this same account (one connection sees both) — but you chose a separate account, so this manual package is the path.
