# HIMS static Vercel preview

The production Laravel application remains in `app/`, `resources/`, `routes/`, `public/`, and the other standard framework directories. The separate `static-preview/` tree is a frontend-only export for stakeholder review on Vercel; it does not provide Laravel routes, authentication, persistence, authorization, APIs, or database services.

## Refresh the export

Install PHP and Node dependencies, then render the current approved Blade views and copy their local assets:

```powershell
composer install
npm install
npm run preview:export
```

The export command recreates only `static-preview/`. It renders `/`, `/login`, `/dashboard`, `/profile`, `/settings`, and `/reports`, localizes Poppins, Bootstrap, and Phosphor assets, and updates only the copied session redirects to trailing-slash static URLs.

## Build and preview locally

```powershell
npm run build
npx serve dist
```

Open the URL printed by the static server. The build deletes only the repository's `dist/` directory, copies `static-preview/` into it, and fails if required pages/assets are missing or if PHP, Blade, localhost, or runtime HTML-include references remain.

## Deploy to Vercel

Import this repository in Vercel with the project root left at the repository root. `vercel.json` runs `npm run build` and publishes `dist/`; no framework preset or serverless PHP runtime is required.

## Preview limitations

- Sign-in is a browser session simulation; any non-empty password is accepted and never stored.
- Logout, route guards, remembered email, theme selection, navigation, search, sidebar behavior, and dashboard interactions are frontend-only.
- Dashboard content is sample data bundled in JavaScript.
- Fleet and other backend modules remain unavailable until formal integration.
- Direct static URLs use trailing slashes, such as `/dashboard/` and `/settings/`.
