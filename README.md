# Center Mass

A small, self-hosted Next.js application for tracking daily weight and viewing a
rolling average.

## Included

- Next.js App Router with TypeScript
- shadcn/ui components with Tailwind CSS
- SQLite persistence through `better-sqlite3`
- Server actions for adding and deleting entries
- Configurable rolling-window size
- Weight and rolling-average chart with selectable time ranges
- Full input history
- Vitest coverage for the average calculations
- Docker image and Compose file for home-server deployment

## Local development

Requirements:

- Node.js 22 or newer
- npm

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The SQLite database is
created automatically at `./data/center-mass.db`.

## Commands

```bash
npm run dev        # Start the development server
npm run build      # Create a production build
npm start          # Start the production server
npm run lint       # Run ESLint
npm test           # Run unit tests once
npm run test:watch # Run unit tests in watch mode
```

## Home-server deployment

```bash
docker compose up -d --build
```

The app is exposed on port `3000`. Weight data lives in the named Docker volume
`center-mass-data`, mounted at `/app/data`, so container replacement does not
remove it.

For access beyond your trusted local network, put the app behind a reverse proxy
with HTTPS and add authentication before exposing it publicly.

## Project map

```text
src/
  app/                 Routes, layout, styles, and server actions
  components/          Forms, chart, and history UI
  db/                  SQLite connection, schema initialization, repositories
  lib/                 Rolling average and validation
data/                   Local SQLite database (gitignored)
```

Weights are stored internally in kilograms. Unit preferences, authentication,
imports/exports, and backups are intentionally left as future application
features.
