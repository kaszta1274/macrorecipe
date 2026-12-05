#!/bin/sh
set -eu

goose -dir /app/migrations postgres "$DB_URL" up

if [ -n "${SEED_MODE:-}" ]; then
	seeder -mode="$SEED_MODE"
fi

exec server
