# Todo

A to-do app with accounts. Next.js, Tailwind, shadcn/ui, Drizzle, Neon Postgres and Clerk.

## Run it locally

1. Fill in the values in `.env.local` (see `.env.example` for where to find them).
2. Create the database tables: `npm run db:migrate`
3. Start the app: `npm run dev`, then open http://localhost:3000

Accounts, passwords and login emails are handled by Clerk. The database only stores tasks, linked to a Clerk user ID.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the app for development |
| `npm run build` / `npm start` | Build and run the production version |
| `npm run lint` / `npm run typecheck` | Check the code |
| `npm run db:generate` | Create a migration after changing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to the database |

## Where things are

- `src/actions/tasks.ts`: creating and changing tasks, with ownership checks
- `src/proxy.ts` and `src/lib/session.ts`: login checks
- `src/db/schema.ts`: database tables
- `src/components/tasks/`: the task screens
