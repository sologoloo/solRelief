# 🆘 Emergency Donation Tracker

A transparent relief-fund tracking dApp on Solana. Built for hackathons.

## What It Does

- **Organizers** create campaigns that accept SOL donations
- **Anyone** can donate SOL directly on-chain (Devnet)
- **Organizers** record spending with notes for full transparency
- **Public dashboard** shows totals + every donation/spend with Solana Explorer links
- **Backend verifies** every transaction signature on-chain before recording it

> **Important:** This MVP uses standard Solana `SystemProgram.transfer` instructions — no custom Rust/Anchor program needed. All records are verified via on-chain transaction signatures.

## Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Node.js + Express + TypeScript |
| Frontend | React (Vite) + TypeScript + Tailwind CSS |
| Blockchain | Solana Devnet via `@solana/web3.js` |
| Wallet | `@solana/wallet-adapter-react` (Phantom, Solflare) |
| Database | SQLite + Prisma ORM |

## Repo Structure

```
/
├── server/
│   ├── prisma/schema.prisma      # Data model
│   ├── src/
│   │   ├── index.ts              # Express server
│   │   ├── routes/campaigns.ts   # All API endpoints
│   │   └── solana/verify.ts      # On-chain tx verification
│   └── .env.example
├── web/
│   ├── src/
│   │   ├── pages/                # Home, CreateCampaign, CampaignDetail
│   │   ├── components/           # Navbar, DonateWidget, AdminSpendPanel, ActivityList
│   │   └── lib/                  # Solana helpers, API client
│   └── .env.example
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js ≥ 18
- A Solana wallet browser extension (Phantom or Solflare)
- Devnet SOL (free from [faucet](https://faucet.solana.com))

### 1. Clone & Install

```bash
cd server && npm install
cd ../web && npm install
cd ..
```

### 2. Configure Environment

```bash
# Server
cp server/.env.example server/.env
# (defaults are fine for local dev)

# Web
cp web/.env.example web/.env
```

### 3. Initialize Database

```bash
cd server
npx prisma migrate dev --name init
cd ..
```

### 4. Start Both Servers

Terminal 1 — Backend (port 3001):
```bash
cd server && npm run dev
```

Terminal 2 — Frontend (port 5173):
```bash
cd web && npm run dev
```

Open http://localhost:5173

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/campaigns` | Create a campaign |
| GET | `/api/campaigns` | List all campaigns |
| GET | `/api/campaigns/:id` | Get campaign details + totals |
| POST | `/api/campaigns/:id/donations` | Record a verified donation |
| POST | `/api/campaigns/:id/spends` | Record a verified spend |
| GET | `/api/campaigns/:id/activity` | Get merged activity feed |

## 3-Minute Demo Script

1. **Connect wallet** — Click "Select Wallet" → Phantom → Approve
2. **Create campaign** — Click "Create Campaign", fill in title/description/target, submit
3. **Donate** — On campaign page, enter 0.1 SOL, click Donate, approve tx
4. **View transparency** — Show the activity list, click Explorer links to prove on-chain
5. **Record spend** — (As organizer) fill recipient, amount, note → send, approve tx
6. **Show dashboard** — Totals update: Raised / Spent / Balance with full audit trail
7. **Explain verification** — Backend fetches each tx from Solana, parses the transfer, and confirms addresses + amounts match before storing

## How Verification Works

When a user submits a transaction signature:

1. Backend calls `connection.getParsedTransaction(signature)`
2. Confirms the tx was successful (no errors)
3. Parses `SystemProgram.transfer` instructions
4. For **donations**: verifies `destination === campaignAddress` and `source === donorPubkey`
5. For **spends**: verifies `source === organizerPubkey` and `destination === toPubkey`
6. Confirms `lamports` match the submitted amount
7. Only then saves to database

## License

MIT
