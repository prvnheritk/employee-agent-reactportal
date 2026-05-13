# Deploying to Salesforce Experience Cloud

The bundle produced by `npm run build` is a static SPA. To host it inside a
Salesforce Experience Cloud site, package it as a Static Resource or upload it
to a LWR site and reference it from an LWC wrapper.

## Option 1 — Static Resource + LWC wrapper

1. Build with a sub-path base:

   ```bash
   VITE_PUBLIC_BASE_PATH=/employeevforcesite/s/sfsites/c/resource/reactapp/ \
   npm run build
   ```

   Adjust the path to match the URL Salesforce assigns to your static
   resource (`/resource/<resourceName>/`).

2. Zip the `dist/` folder:

   ```bash
   cd dist && zip -r ../reactapp.zip . && cd -
   ```

3. Create a Static Resource named `reactapp` with that zip (Setup →
   Static Resources, cache control: Public).

4. In your DX project, create an LWC wrapper that mounts the bundle's
   `index.html` in an iframe (or use the `lightning/platformResourceLoader`
   to inject the JS/CSS directly into a Lightning component).

5. Drop the LWC onto an Experience Builder page. Make sure the component
   metadata exposes `lightningCommunity__Page` (and optionally
   `lightningCommunity__Default`) as targets.

## Option 2 — LWR Single-Page App

If your site type is **LWR**, you can copy `dist/*` straight into the site's
`assets/` folder and reference `assets/index.html` from a custom route. LWR
serves SPA assets without an iframe, which is the smoothest UX.

## Runtime config

Because env vars are inlined at build time, an Experience Cloud deployment
typically uses **runtime config** instead:

1. Skip the `VITE_*` env vars at build time.
2. Render a small inline `<script>` on the host page that sets
   `window.__APP_CONFIG__`:

   ```html
   <script>
     window.__APP_CONFIG__ = {
       sfOrgUrl: "https://acme.my.salesforce.com",
       agentId: "0XxXXXXXXXXXXXXXXX",
       deploymentName: "Employee_Agent",
       accSdkUrl: "/assets/acc/acc-sdk.js",
       chatMode: "floating"
     };
   </script>
   ```

3. `src/config/env.ts` will pick that up automatically — it prefers
   `window.__APP_CONFIG__` over the build-time env.

## CSP / trusted sites

The ACC SDK loads from your org domain. Add the org domain to the site's
**Trusted Sites for Scripts** under *Experience Builder → Settings → Security
& Privacy*. Same for any auth token endpoint you call.
