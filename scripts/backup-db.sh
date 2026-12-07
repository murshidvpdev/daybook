#!/bin/bash
# Nightly Postgres dump to iCloud Drive, keeps the newest 14.
set -euo pipefail
DEST="$HOME/Library/Mobile Documents/com~apple~CloudDocs/daybook-backups"
mkdir -p "$DEST"
/usr/local/bin/docker exec daybook_prod-db-1 pg_dump -U daybook -Fc daybook > "$DEST/daybook-$(date +%F).dump"
ls -1t "$DEST"/daybook-*.dump | tail -n +15 | xargs -I{} rm -- {}
