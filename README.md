# ReactApp — Agentforce Employee Portal

A generic, deployment-agnostic React + TypeScript portal that embeds a
Salesforce **Agentforce Employee Agent** using the **ACC SDK**
(`embedAgentforceClient()`).

- React 18 + TypeScript + Vite
- TailwindCSS with light/dark theme
- React Router (Dashboard / Knowledge / Agent pages)
- Inline **and** floating chat modes (config-driven)
- Placeholder auth/token service with cached short-lived tokens
- Session persistence across reloads
- Heroku-ready static server, Experience Cloud notes included

ACC SDK reference:
<https://developer.salesforce.com/docs/platform/accsdk/guide/acc-sdk-integrate.html>

## Project layout

```
uiBundles/ReactApp/
├── public/                      Static assets (favicon, etc.)
├── src/
│   ├── components/
│   │   ├── Agent/               AgentforceChat, InlineChat, FloatingChat, error boundary
│   │   ├── Layout/              AppLayout, Header, Sidebar, Footer
│   │   └── common/              LoadingSpinner, ErrorMessage
│   ├── config/env.ts            Typed env-var access (build-time + runtime)
│   ├── context/ThemeContext.tsx Light/Dark/System theme provider
│   ├── hooks/useAgentforce.ts   Owns the ACC SDK client lifecycle
│   ├── pages/                   Dashboard, Knowledge, AgentPage, NotFound
│   ├── services/
│   │   ├── accSdkLoader.ts      Dynamically injects the ACC SDK script
│   │   ├── authService.ts       Placeholder token provider w/ caching
│   │   └── sessionService.ts    LocalStorage session mirror
│   ├── types/accSdk.d.ts        Ambient types for the global SDK
│   ├── App.tsx                  Routes + global FloatingChat
│   ├── main.tsx                 React/Router/Theme bootstrap
│   └── index.css                Tailwind layers + component classes
├── docs/experience-cloud.md     SF Experience Cloud deployment notes
├── .env.example                 All supported env vars
├── app.json                     Heroku "Deploy to Heroku" manifest
├── Procfile                     Heroku web dyno entry
├── server.js                    Node static + SPA fallback server
├── static.json                  Alternate buildpack (heroku-buildpack-static)
├── vite.config.ts               Vite config (alias, base path, chunks)
├── tailwind.config.js           Tailwind theme tokens
├── tsconfig.json                TypeScript strict config
└── package.json
```

## Prerequisites

- Node.js **18+** and npm **9+**
- A Salesforce org with **Agentforce** enabled and at least one agent published
- The **Agent ID** (`0Xx…`), **Embedded Service deployment** developer name, and
  the **ACC SDK script URL** for your org

## Local development

```bash
cd uiBundles/ReactApp
cp .env.example .env       # then edit values
npm install
npm run dev
```

The dev server starts on <http://localhost:5173> (override with
`VITE_DEV_PORT`). Hot reload, source maps, and TypeScript checking are all
enabled.

### Configure

Every variable is documented in `.env.example`. The four required ones for
Agentforce to actually mount:

| Variable                | Notes                                                           |
| ----------------------- | --------------------------------------------------------------- |
| `VITE_SF_ORG_URL`       | My Domain, e.g. `https://acme.my.salesforce.com`                |
| `VITE_AGENT_ID`         | 18-char ID starting with `0Xx`                                  |
| `VITE_DEPLOYMENT_NAME`  | Setup → Embedded Service Deployments → developer name           |
| `VITE_ACC_SDK_URL`      | URL of the ACC bootstrap script served by your org              |

Optional but useful:

- `VITE_CHAT_MODE` — `inline` or `floating` (default).
- `VITE_AUTH_TOKEN_ENDPOINT` — URL that returns a short-lived auth token. Wire
  this up to your back end (see `src/services/authService.ts`). Leave empty
  for guest mode.
- `VITE_DEFAULT_THEME` — `light`, `dark`, or `system`.
- `VITE_PUBLIC_BASE_PATH` — sub-path when hosting under a prefix (Experience
  Cloud static resources, etc.).

If the required vars are missing the Agent components render a friendly
"Agentforce unavailable / set these variables" message instead of crashing —
this is intentional so the rest of the portal stays usable during onboarding.

## Production build

```bash
npm run build
```

Outputs to `dist/`. Validate locally:

```bash
npm run preview
```

## Deployments

### 1. Heroku

```bash
heroku create reactapp-agentforce
heroku stack:set heroku-22
heroku buildpacks:set heroku/nodejs
git push heroku main
heroku config:set VITE_SF_ORG_URL=...   VITE_AGENT_ID=...   \
                  VITE_DEPLOYMENT_NAME=... VITE_ACC_SDK_URL=...
```

`heroku-postbuild` runs `npm run build`. The web dyno starts `node server.js`
(see `Procfile`), which serves `dist/` with gzip, immutable asset caching, and
SPA fallback.

Alternatively, with `heroku-buildpack-static` you don't need `server.js`:
`static.json` is already configured for that path.

A one-click "Deploy to Heroku" workflow is also supported — see `app.json`.

### 2. Salesforce Experience Cloud

See `docs/experience-cloud.md` for the full walkthrough. Short version:

- Build with `VITE_PUBLIC_BASE_PATH=/your/static/path/`.
- Upload `dist/*` as a static resource (or drop it into an LWR site).
- Either build-time env vars **or** runtime config via
  `window.__APP_CONFIG__` (the env loader supports both).
- Add your org domain to the site's *Trusted Sites for Scripts*.

### 3. Any static host (S3, Cloudflare Pages, Netlify, Vercel, GitHub Pages)

Upload `dist/` after `npm run build`. Make sure the host serves `index.html`
for unknown paths (SPA fallback).

## ACC SDK integration

The SDK is loaded lazily — never blocks first paint:

- `src/services/accSdkLoader.ts` — single dynamic `<script>` injection,
  de-duped via a module-level promise. Falls back to `window.SalesforceAgentforce`
  if the SDK build registers a namespace instead of a bare function.
- `src/hooks/useAgentforce.ts` — owns the lifecycle. Calls
  `embedAgentforceClient({ orgUrl, agentId, deploymentName, mode, target, user, theme, persistSession, getAuthToken })`
  with values pulled from `env`. Destroys the client on unmount or option
  changes. Pushes lightweight option updates (theme, user) without re-mounting.
- `src/components/Agent/AgentforceChat.tsx` — wraps the hook with loading,
  error, and missing-config UIs. `InlineChat` and `FloatingChat` are thin
  wrappers that pick the mode.

To swap to a different SDK build, edit only `accSdkLoader.ts` and the type
definitions in `src/types/accSdk.d.ts`.

## Scripts

| Script              | What it does                                |
| ------------------- | ------------------------------------------- |
| `npm run dev`       | Vite dev server                             |
| `npm run build`     | Type-check + production build to `dist/`    |
| `npm run preview`   | Serve the production build locally          |
| `npm run typecheck` | TypeScript type-check only                  |
| `npm run lint`      | ESLint                                      |
| `npm start`         | Production Node server (`server.js`)        |

## License

Internal use — see your organization's license.
