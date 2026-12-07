# Self-host on your Mac (replaces EC2 + RDS)

Frontend stays on Cloudflare Pages. Only API + DB move. Public path:
phone → Pages (`/api/*` function) → Tailscale Funnel (free `*.ts.net` HTTPS) → Mac:8000.

## One-time setup
1. Install Docker Desktop (Settings → start at login) and the Tailscale Mac app; sign in.
   Enable Funnel for your tailnet (admin console → Access controls → funnel attr; the CLI prints the link).
2. `cp .env.prod.example .env.prod`, fill secrets. Copy `JWT_SECRET`/`ADMIN_JWT_SECRET`
   from the EC2 `.env` so existing logins and SMS keys stay valid.
3. Start the DB only, then restore the RDS dump (dump it first: `pg_dump -Fc "<rds-url>" -f rds.dump`):
   `docker compose -f docker-compose.prod.yml --env-file .env.prod up -d db`
   `docker exec -i daybook_prod-db-1 pg_restore -U daybook -d daybook --no-owner --clean --if-exists < rds.dump`
4. `docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build`
5. `tailscale funnel --bg 8000` → prints `https://<mac>.<tailnet>.ts.net`. Check `/health` on it.
6. Set `BACKEND_ORIGIN` in `frontend/functions/api/[[path]].js` to that URL, PR, merge.
   Remove the `deploy-ec2` job from `ci.yml` in the same PR.
7. Never sleep: `sudo pmset -a sleep 0` (plugged in, lid open).
8. Backups: `cp scripts/com.daybook.backup.plist ~/Library/LaunchAgents/ && launchctl load ~/Library/LaunchAgents/com.daybook.backup.plist`
   (grant `/bin/bash` Full Disk Access if iCloud writes are denied.)

## Deploying later
`git pull && docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build`
(migrations run on container start).

## Rollback
Point `BACKEND_ORIGIN` back at EC2 until you delete it. Don't delete EC2/RDS until step 5 passes
and a day of SMS captures has landed.
