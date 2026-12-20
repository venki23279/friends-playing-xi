# Friends Playing XI

A static web app (no build step) with a Supabase backend.

## 1. Supabase
1. Create a project at supabase.com.
2. SQL Editor > New query > paste `supabase.sql` > Run.
3. Project Settings > API: copy the **Project URL** and the **anon public** key.
4. Paste both into `config.js`.

## 2. GitHub
Create a new repository and upload `index.html`, `config.js`, `supabase.sql` and `README.md`
(Add file > Upload files > Commit).

## 3. Deploy (pick one)
- **GitHub Pages:** repo Settings > Pages > Deploy from branch `main`, folder `/ (root)`.
- **Netlify or Vercel:** import the repo, leave build command empty, publish directory `/`.

Share the link with your friends. Each person saves their name once on their phone.

## Notes
- Anyone with the link can add, reply to and delete plans. Keep the link among friends.
- Only the anon key goes in `config.js`. Never use the service-role key.
- Reminders are a per-phone flag on the card, not push notifications.
