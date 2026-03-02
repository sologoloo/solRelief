# Vercel Deployment — Emergency Donation Tracker

## Environment Variables

Set these in the **Vercel Dashboard → Settings → Environment Variables**:

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/dbname?sslmode=require` |
| `RPC_URL` | Solana RPC endpoint | `https://api.devnet.solana.com` |

## Database Setup (Vercel Postgres)

1. Go to **Vercel Dashboard → Storage → Create Database → Postgres**
2. Connect it to your project — this auto-sets `DATABASE_URL`
3. Run the migration (see below)

## Deploy Steps

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Link your project (run from root of the repo)
cd /path/to/solana
vercel link

# 4. Push your DATABASE_URL to Vercel env (or set via dashboard)
vercel env add DATABASE_URL

# 5. Run Prisma migration against the remote DB
cd server
DATABASE_URL="your-postgres-url" npx prisma migrate deploy
cd ..

# 6. Deploy to preview
vercel

# 7. Deploy to production
vercel --prod
```
