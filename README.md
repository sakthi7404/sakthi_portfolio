# Sakthi Poornima portfolio

React + Vite + three.js.

    npm install
    npm run dev
    npm run build

## Admin panel
Open `/admin` (or `/#admin`). Colors, photo, about, experience, education, skills and projects can be edited there.

1. In Supabase, add a login under Authentication > Users.
2. Put that email on the last line of `supabase/setup.sql`, then run the file in the SQL Editor.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel (Settings > Environment Variables) and redeploy.

Without step 3 the panel runs in preview mode and saves only in the browser.

## Contact form
Messages are sent by FormSubmit to the email in the admin panel. The first message triggers an activation email: open it and confirm once.

## Files
- `src/content.js`: starting content. `src/store.js`: loading and saving.
- `src/objects.js`: 3D objects. `src/motion.js`: scroll and pointer effects. `src/styles.css`: layout.
