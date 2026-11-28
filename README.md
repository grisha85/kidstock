# <img src="public/favicon.png" alt="KidStock Logo" width="32" height="32" style="vertical-align: middle; display: inline-block;" /> KidStock

**Educational stock market paper-trading where parents act as the broker and kids learn real-world investing.**

[Live App](https://grisha85.github.io/kidstock/) · [How-To GIFs](#how-to-guides)

![KidStock Quick Tour](docs/gifs/tour.gif)

---

## How It Works

Parents hold real allowance cash and credit virtual funds in the **Parent Broker Portal**. Kids sign in with their own Google account (or try **Demo Mode**), research 60 curated stocks & ETFs, and trade fractional shares with live market prices.

```mermaid
flowchart LR
    P["Parent Broker\n(Real Cash & Google Auth)"] -->|"Deposits / Monthly\nAuto-Allowance"| V["Kid Piggy Bank\n(Cash Balance)"]
    V -->|"Buy Fractional Shares\n(6-decimal precision)"| M["60 Curated Stocks & ETFs\n(8 Categories)"]
    M -->|"Live Quotes & 1M Charts"| H["FIFO Holdings\n(Per-Lot P&L)"]
    H -->|"Partial Sale or\nSell All (100%)"| V
```

---

## Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend (React 19 · Vite 8 · Tailwind v4)"]
        UI["KidDashboard / ParentPortal / StockDetailModal"]
        PE["portfolioEngine.ts\n(FIFO Lots & Balances)"]
        MS["marketService.ts\n(Quotes & 1M History)"]
        UI <--> PE
        UI <--> MS
    end

    subgraph Firebase["Firebase Backend"]
        AUTH["Firebase Auth\n(Google Sign-In + Demo Mode)"]
        FS["Cloud Firestore\n(Families, Portfolios, Stocks)"]
    end

    subgraph GH["GitHub Actions"]
        CRON["Hourly Cron\n(sync-market.yml)"] -->|"Finnhub Quotes"| FS
        DEP["Deploy\n(deploy.yml)"] -->|"Static SPA"| PAGES["GitHub Pages"]
    end

    Client <-->|"Role-scoped Rules\n(firestore.rules)"| Firebase
```

---

## Core Features

| Area | What It Does |
| :--- | :--- |
| **Role-Based Access** | Google Sign-In via Firebase Auth separates **Parent** (family broker) and **Kid** (portfolio-only) views, plus instant **Parent Demo** and **Kid Demo** modes. |
| **FIFO Lot Accounting** | Tracks every purchase batch with date, cost basis, 6-decimal share precision, per-lot P&L, and dust-free **Sell All (100%)** liquidation. |
| **Recurring Allowance** | Automated monthly auto-deposits per child configured in the Parent Broker Portal. |
| **60 Curated Stocks & ETFs** | 8 kid-friendly categories (`Gaming & Toys`, `Tech & Phones`, `Food & Drinks`, `Shoes & Apparel`, `Media & Parks`, `Autos & Mobility`, `Retail & Travel`, `ETFs`). |
| **Kid-Friendly Insights** | 1-month interactive chart with day-over-day hover, P/E ratio, 1Y growth, volatility, market cap, `%` calculator, and post-trade market lessons. |
| **Ledger & Bilingual UI** | Filterable transaction history with CSV/JSON export, plus full **English (EN)** and **Hebrew (HE / RTL)** support. |

---

## How-To Guides

### 1. Add a Child & Starting Cash
Open **Parent Broker** → **Manage Accounts** → **+ Add New Child**, enter their name, starting cash, and Gmail address.

![How to add a kid](docs/gifs/add-kid.gif)

### 2. Buy & Sell Stocks
Select any stock card, pick a dollar amount (e.g. `$20`) to buy fractional shares, or open an existing holding to **Sell** / **Sell All (100%)**.

![How to buy and sell stock](docs/gifs/buy-sell-stock.gif)

---

## Quick Start

```bash
git clone https://github.com/grisha85/kidstock.git
cd kidstock
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — use **Parent Demo** or **Kid Demo** immediately, or add your Firebase config in `.env` for cloud sync.

| Stack | Details |
| :--- | :--- |
| **Runtime & Build** | Node.js 24+, TypeScript 7, Vite 8 |
| **UI & Effects** | React 19, Tailwind CSS v4, Lucide Icons, Canvas Confetti, Web Audio API |
| **Cloud & Hosting** | Firebase Auth, Cloud Firestore (`firestore.rules`), GitHub Pages |

---

## Project Layout

```
kidstock/
├── docs/gifs/              # Tour & how-to GIFs for documentation
├── scripts/                # Finnhub -> Firestore sync & site recording scripts
├── src/
│   ├── components/         # KidDashboard, ParentPortal, StockDetailModal, Charts, Modals
│   ├── data/               # 60 curated stocks & ETFs (stockCatalog.ts)
│   ├── i18n/               # EN & HE (RTL) translations
│   ├── services/           # firebaseAuthService, firestoreSyncService, marketService, portfolioEngine
│   └── utils/              # Currency & gain/loss formatters
├── firestore.rules         # Role-scoped Firestore security rules
└── package.json
```

## License

MIT License. Free and open source for families everywhere.
