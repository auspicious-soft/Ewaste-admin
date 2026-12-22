# Revolt Website

The Revolt app (`../Revolt`, React Native) running in the browser. It uses the same
screens, the same state and data layer (Redux Toolkit, React Query, axios) and the same
backend API (`../e-waste-backend`). It is built with **Vite + react-native-web**.

- `/` is a public landing page (`src/screens/Intro`).
- On phones the site looks like the app, with its bottom tab bar.
- On tablets and desktops screens sit in a centred column. Desktop (1024px and up)
  replaces the tab bar with a sidebar. The login screens become a split brand panel and form.

## Setup

```bash
npm install
cp .env.example .env   # then set the API URL
npm run dev            # http://localhost:5173
```

`.env`:

```
VITE_API_BASE_URL=http://localhost:8000/api/
```

The trailing slash matters: endpoints are joined onto it the same way as in the app.
The backend already allows any origin (CORS), so no backend change is needed.

| Script              | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Dev server with hot reload                    |
| `npm run build`     | Typecheck, then production build into `dist/` |
| `npm run build:only`| Production build without the typecheck        |
| `npm run preview`   | Serve `dist/` locally (port 4173)             |
| `npm run typecheck` | TypeScript only                               |

## Deploying

`dist/` is a static single-page app. Configure the host to serve `index.html` for
every unknown path, so links like `/pickups/<id>` work on refresh:

- **Netlify**: a `public/_redirects` file containing `/* /index.html 200`
- **Vercel**: a rewrite of `/(.*)` to `/index.html`
- **nginx**: `try_files $uri /index.html;`

`VITE_API_BASE_URL` is baked in at build time, so set it before running `npm run build`.

## URLs

| Path | Screen |
| ---- | ------ |
| `/` | Landing page |
| `/login`, `/verify-otp`, `/onboarding`, `/terms` | Auth (`/login?role=collector` for collectors) |
| `/home`, `/pickups`, `/history`, `/profile` | User tabs |
| `/schedule-pickup`, `/pickups/:id`, `/notifications`, `/addresses`, `/addresses/edit`, `/profile/edit`, `/help`, `/legal`, `/profile/delete`, `/report-problem`, `/reports` | User screens |
| `/collector/home`, `/collector/pickups`, `/collector/history`, `/collector/profile` | Collector tabs |
| `/collector/requests/:id`, `/collector/requests/:id/collect`, `/collector/jobs/:id`, … | Collector screens |

The full list is in `src/Routes/linking.ts`.
- Screens that receive an object in the app (a pickup, a request, an address) get only
  its id in the URL. They fetch the rest, so a refresh or a shared link still works.
- Visiting a user page while logged out sends you to login. Visiting a page for the
  other role sends you to your own home.

## How the port works

Most of `src/` is the app's code unchanged. The web-specific parts:

- **`vite.config.ts`**: aliases replace native-only modules with small browser versions
  in `src/web/shims/`. Those are react-native, `@env`, AsyncStorage (localStorage),
  NetInfo, fast-image, linear-gradient, image-picker (a file input; `launchCamera` opens
  the camera on phones) and react-native-svg. SVG icons are imported as React components
  through `vite-plugin-svgr`.
- **`src/web/AppLayout.tsx`**: the desktop sidebar, the auth split screen, the
  centred-column frame, and the login/role guards. It also makes `goBack()` go home
  when there is no history, for example when a page was opened directly.
- **`src/web/Alert.tsx`**: a working `Alert.alert` (react-native-web's does nothing).
- **`src/Utilities/Responsive.ts`**: breakpoints and the `useResponsive()` hook.
  `Metrics.tsx` clamps its scale to phone sizes, so the app's sizes stay sensible on
  large screens.
- **Maps**: `react-native-maps` is replaced by Leaflet with OpenStreetMap tiles
  (`src/Components/WebMap.tsx`). Choosing a location looks up the address with
  OpenStreetMap's Nominatim. "Start Navigation" opens Google Maps directions in a new tab.
- **Uploads**: files picked in the browser are sent as multipart `files`, the same field
  the backend's `/upload` expects.
- **Images**: the large onboarding and login PNGs are converted to WebP, which takes
  them from 3–5 MB each to 30–400 KB.

### Differences from the app

- **Push notifications**: Firebase messaging is stubbed out
  (`src/Firebase/NotificationService.ts`). In-app notifications still load from the API.
  Adding web push needs a Firebase web config and a service worker.
- **Country picker**: a simple searchable list. As in the app, only the 10-digit number
  is sent to the backend.
- **Splash screen**: removed. The saved session is read before the first render.
