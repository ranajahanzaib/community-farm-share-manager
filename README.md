# ShareTheShare

A self-hosted community-supported agriculture workspace for managing harvest boxes, pickups, produce exchanges and household inventory.

![Member overview showing the weekly harvest and kitchen planner](docs/screenshots/overview.png)

_Member overview using the built-in Willow Creek preview._

## Project status

The current implementation includes member and administrator workspaces, authentication, harvest draft editing and publication, pickup views, holiday pause requests and approvals, basic exchange proposals and inventory tracking. Partnership scheduling, recipes, complete exchange handling, notification delivery and several administrative tools remain in development. The application has not completed a production security review.

## Harvest preview

![Weekly box view](docs/screenshots/harvest.png)

The box view provides produce details and links into the member workspace. The screenshots show the built-in preview; authenticated workflows require PostgreSQL and a configured account.

## Local development

Install Node.js 22 or newer, pnpm and Docker Compose.

```sh
pnpm install --frozen-lockfile
cp .env.example apps/web/.env.local
```

Set a random `BETTER_AUTH_SECRET` in `apps/web/.env.local`. For a local sample dataset, set `DEMO_MODE=true` and choose a unique `DEMO_PASSWORD` of at least 12 characters in the same file.

```sh
docker compose up -d
pnpm --filter web db:migrate
pnpm --filter web db:seed
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The seed creates `alex@willow.example` and `admin@willow.example` using the supplied local password. Do not reuse these credentials elsewhere.

## Checks

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm --filter web exec playwright install
pnpm --filter web e2e
```

## Architecture

The Next.js App Router application is in `apps/web`. Domain services and authorization helpers are in `lib`, HTTP handlers in `app/api`, and PostgreSQL migrations in `drizzle`. Better Auth manages sessions. Farm membership determines access to farm records. Drizzle manages database queries and migrations.

## Deployment

Use a dedicated PostgreSQL application account and set `DATABASE_URL`, `BETTER_AUTH_URL` and a strong `BETTER_AUTH_SECRET` through the deployment environment. Keep `DEMO_MODE` disabled and omit `DEMO_PASSWORD` and `SEED_ACCOUNTS`. Run migrations in a trusted deployment job and serve the application behind HTTPS. Monitor `/api/health`.

Production deployment requires completion of the outstanding workflows and a security review. Avoid using sample accounts or real member data in the current release.

## Backups

Use `pg_dump` with a protected connection string and a custom-format archive. Restore with `pg_restore` into a fresh database and verify the restored data before switching traffic. Restrict backup access and test restoration regularly.

## Photography

Produce photography is sourced from Unsplash. See the [Unsplash license](https://unsplash.com/license) for usage terms.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Report vulnerabilities through the private channel described in [SECURITY.md](.github/SECURITY.md).

## License & Custom Work

[![Hire me](https://img.shields.io/badge/Open%20to%20work-work%40withrana.com-brightgreen)](mailto:work@withrana.com) [![LinkedIn](https://img.shields.io/badge/LinkedIn-workwithrana-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/workwithrana)
[![Upwork](https://img.shields.io/badge/Upwork-Hire%20Me-14A800?style=flat&logo=upwork&logoColor=white)](https://www.upwork.com/freelancers/~01bbcf6edb91a8df5f)
[![Contra](https://img.shields.io/badge/Contra-Hire%20Me-000000?style=flat)](https://contra.com/ranajahanzaib/)

**License:** MIT, see [LICENSE](LICENSE). Free for personal, academic, and commercial use.

**Author:** Rana Jahanzaib

**Need this built for your stack?** Email me what you’re working on: work@withrana.com
