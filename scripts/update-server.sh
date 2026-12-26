#!/bin/sh
# Runs the newest published version of the app. Does nothing when that version
# is already in use, and saves a copy of the database before replacing it.
# Meant to run from cron; see "Home-server deployment" in the README.
set -eu
cd "$(dirname "$0")/.."

docker compose pull --quiet
newest=$(docker image inspect --format '{{.Id}}' "$(docker compose config --images)")
container=$(docker compose ps --all --quiet)

if [ -n "$container" ]; then
  [ "$(docker inspect --format '{{.Image}}' "$container")" != "$newest" ] || exit 0

  mkdir -p backups
  docker compose run --rm -T center-mass node -e \
    'process.stdout.write(require("better-sqlite3")(process.env.DATABASE_PATH).serialize())' \
    > backups/unfinished
  mv backups/unfinished "backups/$(date +%F-%H%M%S).db"
fi

docker compose up --detach

# Earlier versions of this app only; other images on the server are left alone.
docker image prune --force \
  --filter label=org.opencontainers.image.source=https://github.com/maduroe/center-mass
