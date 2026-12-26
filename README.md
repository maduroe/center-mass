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

Merging to `main` publishes a new Docker image through
[GitHub Actions](.github/workflows/ci.yml). The server checks for it every 5
minutes, saves a copy of the database in `backups/`, and restarts the app.

An unprivileged Proxmox container needs two options before Docker works in it. Set
them on the Proxmox host, then restart the container:

```bash
pct set <id> --features nesting=1,keyctl=1
```

To set it up on a server with Docker and its Compose plugin, as root:

```bash
git clone https://github.com/maduroe/center-mass.git /opt/center-mass
/opt/center-mass/scripts/update-server.sh
```

Then add this line with `crontab -e`:

```cron
*/5 * * * * /opt/center-mass/scripts/update-server.sh 2>&1 | logger -t center-mass
```

If the download is refused, make the package public on GitHub: your profile →
Packages → center-mass → Package settings → Change visibility.

**Moving an existing installation**

- Already running with Docker Compose from a checkout of this repository: run
  `git pull` in that folder and use it instead of `/opt/center-mass`, so the app
  keeps its data.
- Running without Docker: clone the repository, or run `git pull` if it is already
  there. Then stop the app and copy its database, once, before the first update.
  Recent entries can be in `center-mass.db-wal` only, so copy all the files:

  ```bash
  cd /opt/center-mass
  (cd /path/to/old/data && tar -c center-mass.db*) |
    docker compose run --rm -T center-mass tar -x -C data
  ```

**When something goes wrong**

- `journalctl -t center-mass` shows what the updates did, and
  `docker compose logs` what the app says.
- To undo a change, revert its pull request. That deploys like any other change.
- To put a database copy back:

  ```bash
  cd /opt/center-mass
  docker compose stop
  docker compose run --rm -T center-mass \
    sh -c 'rm -f data/center-mass.db* && cat > data/center-mass.db' < backups/FILE.db
  docker compose up --detach
  ```

  Do this too if an update keeps failing at copying the database: that means the
  database is damaged, and updates wait until it is repaired.

Copies are only made before an update and stay on the same disk, so include the
server in your regular backups too.

The app is exposed on port `3000`. Weight data lives in the named Docker volume
`center-mass-data`, mounted at `/app/data`, so container replacement does not
remove it. To build the image yourself, run `docker compose up -d --build`.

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
and imports/exports are intentionally left as future application features.
