# <img src="public/favicon.png" alt="KidStock Logo" width="36" height="36" style="vertical-align: middle; display: inline-block;" /> KidStock

**The educational stock market paper-trading platform where parents act as the broker and kids learn real-world investing.**

**Live App:** [https://grisha85.github.io/kidstock/](https://grisha85.github.io/kidstock/)

---

## 60-Second Video Tutorial

Watch the video walkthrough online:
**[Watch KidStock Tutorial for Kids](https://github.com/grisha85/kidstock/raw/main/videos/KidStock%20Tutorial%20for%20Kids.mp4)**

*(Clicking the link streams or plays the video directly in your web browser)*

---

## How It Works

```
[ Real World ]
  Kid hands $20 allowance / chore money to Parent ──► Parent holds real cash safely
                                                               │
[ KidStock App ]                                               ▼
  Kid unlocks profile with 4-digit PIN ◄────── Parent unlocks Broker Vault & deposits $20
        │
        ▼
  Kid buys $5.00 of Roblox & $10.00 of Apple (Fractional shares, FIFO lots)
        │
        ▼
  Tracks live market value, batch buy profits, history popup, & syncs to per-kid Google Sheets!
```

1. **No Real Money at Risk**: The parent acts as the broker and bank. When a kid earns cash in real life, they hand it to the parent, who credits their virtual Piggy Bank.
2. **Per-User 4-Digit PIN Security (Shared Google Account Ready)**:
   - **Parent Broker PIN**: Protects cash deposits, withdrawals, child PIN resets, and settings so kids on a shared tablet cannot self-deposit funds.
   - **Individual Kid PINs**: Each sibling can lock their own portfolio with a salted SHA-256 4-digit PIN (with brute-force rate limiting), allowing multiple kids and parents to safely share a single family Google account.
3. **Instant Fractional Trading & True FIFO Lot Accounting**:
   - **Per-Batch Buy Lots**: Every purchase is logged with exact date, buy price, shares, cost basis, and individual batch profit/loss.
   - **Aggregated Stock View & Clean 100% Liquidation**: Roll-up view per stock showing total shares, average cost basis, live value, and unrealized gain/loss, with dust-free FIFO sales.
4. **Kid Dashboard Transaction History Popup**: 1-click **History** popup modal directly from the Kid Dashboard with category filters (`All`, `Cash`, `Buys`, `Sells`) and formula-safe CSV/JSON export.
5. **Curated 60 Kid-Favorite Stocks & Index Funds**: Roblox, Apple, Disney, Nike, McDonald's, Tesla, Duolingo, S&P 500 (`SPY`), and more across **8 categories** (`Gaming & Toys`, `Tech & Phones`, `Food & Drinks`, `Shoes & Apparel`, `Media & Parks`, `Autos & Mobility`, `Retail & Travel`, and `Index Funds (ETFs)`).
6. **Economic Indicators & Interactive Explainers**:
   - **Price Tag (P/E Ratio)**: Valuation multiple explained with relatable business analogies.
   - **1-Year Growth**: 12-month performance context beyond daily noise.
   - **Volatility Level**: Stability vs. high-swing risk awareness.
   - **Company Size (Market Cap)**: Total enterprise scale from small-cap to mega-cap (`>$1T`).
   - **Interactive `%` Calculator & Market Guide**: Built-in percentage growth simulator and 7-chapter stock market guide.
7. **1-Click Automated Google Drive & Per-Child Sheets Sync (`drive.file` Scope)**:
   - **Zero access to other files**: Uses Google's isolated `drive.file` OAuth scope, restricting access strictly to the dedicated `KidStock` folder created by the app. OAuth tokens live strictly in ephemeral `sessionStorage` and are revoked on sign-out.
   - **Dedicated Google Spreadsheet per Child**: Automatically maintains `<Child> - KidStock Portfolio` spreadsheets (`Overview`, `Holdings`, and `Ledger` tabs) plus `KidStock - Family Portfolio.json` and `config.json`.
8. **Multi-Language (i18n)**: English (`EN`) and Hebrew (`HE`) with full Right-to-Left (`RTL`) support.

---

## Tech Stack

- **Runtime**: Node.js 26+
- **Frontend**: React 19, TypeScript 7, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons
- **Animation & Audio**: Canvas Confetti & Web Audio API sound synthesizers
- **Cloud Backend**: Google Drive API v3 + Google Sheets API v4 (`drive.file` isolated OAuth scope) + LocalStorage offline persistence
- **Hosting**: GitHub Pages (Static Single-Page Application)

---

## Quick Start

### 1. Run Locally
```bash
git clone https://github.com/<your-username>/kidstock.git
cd kidstock
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 2. Deploy to GitHub Pages (100% Free)
```bash
npm run build
```
Push to `main` and enable **GitHub Pages** under repository **Settings > Pages > Source: GitHub Actions**.

---

## 1-Click Automatic Google Drive Sync (`KidStock` Directory Only)

1. Open **Parent Broker** (create your 4-digit Parent PIN on first visit) and select **Cloud Sync**.
2. Click **"Connect Google Account & Sync Spreadsheets"**.
3. Sign in with your family Google account:
   - Google displays the `drive.file` consent dialog (*"See, create, and edit only the Google Drive files that you use with this app"*).
   - KidStock automatically creates the approved `KidStock` folder, `KidStock - Family Portfolio.json`, `config.json`, and individual Google Spreadsheets for each child.
4. All family devices stay synchronized automatically.

---

## Project Structure

```
kidstock/
├── public/                 # Static assets & optimized favicons
├── src/
│   ├── components/         # Kid & Parent UI components
│   │   ├── Header.tsx                      # Profile switcher, Lock/PIN trigger, language & sound
│   │   ├── KidDashboard.tsx                # Unified kid dashboard (Balance, History button, Holdings, Market)
│   │   ├── PinLockModal.tsx                # Per-user 4-digit PIN setup & unlock keypad (Parent & Kids)
│   │   ├── StockDetailModal.tsx            # Company insights, 1M chart, indicators & buy/sell execution
│   │   ├── PostTradeCelebrationModal.tsx   # Confetti celebration & market execution lesson
│   │   ├── ExplainerTooltip.tsx            # Interactive kid explainers & PercentCalculator
│   │   ├── MarketExplainerCard.tsx         # 7-chapter interactive stock market guide
│   │   ├── TransactionHistoryModal.tsx     # Popup audit ledger & CSV/JSON export
│   │   └── ParentPortal.tsx                # PIN-protected cash vault, kid PINs, Drive sync & backup/restore
│   ├── data/
│   │   └── curatedStocks.ts                # 60 curated stocks & ETFs across 8 categories
│   ├── i18n/                               # Bilingual translations (EN & HE with RTL)
│   ├── services/
│   │   ├── authService.ts                  # Google SSO & Local Guest Mode session manager
│   │   ├── googleDriveFolderService.ts     # OAuth drive.file folder sync & debounced push queue
│   │   ├── googleSheetsPerKidService.ts    # Per-child 3-tab Google Sheets sync & OCC config.json
│   │   ├── marketService.ts                # Stock catalog & visibility-aware live ticker simulation
│   │   ├── portfolioEngine.ts              # FIFO lots, balances, PIN verification & validated JSON/CSV
│   │   └── soundService.ts                 # Web Audio API chimes & confetti triggers
│   ├── utils/
│   │   ├── formatters.ts                   # Currency & sub-cent safe gain/loss formatters
│   │   └── pinSecurity.ts                  # Salted Web Crypto SHA-256 PIN hashing & rate limiting
│   ├── types/
│   │   └── index.ts                        # TypeScript interfaces
│   ├── App.tsx                             # Root state, lazy modals & per-user PIN enforcement
│   ├── index.css                           # Tailwind CSS v4 @theme tokens & base styles
│   └── main.tsx                            # React 19 DOM root
├── vite.config.ts          # Vite 8 + @tailwindcss/vite configuration
└── package.json
```

---

## License
MIT License. Free and open source for families everywhere!
