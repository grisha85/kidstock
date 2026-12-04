import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getGoogleAccessToken, toFirestoreFields } from './firestore-rest.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = path.resolve(__dirname, '../src/data/stockCatalog.ts');

function parseCatalogEntries() {
  const source = fs.readFileSync(CATALOG_PATH, 'utf8');
  const entries = [];
  const regex = /"ticker":\s*"([A-Z0-9.-]+)"[\s\S]*?"category":\s*"([a-z]+)"/g;
  let match;
  while ((match = regex.exec(source)) !== null) {
    entries.push({ ticker: match[1], category: match[2] });
  }
  return entries;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchYahoo1MHistory(symbol) {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1mo&interval=1d`,
      { headers: { 'User-Agent': 'Mozilla/5.0' } }
    );
    if (!res.ok) return undefined;
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const timestamps = result?.timestamp || [];
    const closes = result?.indicators?.quote?.[0]?.close || [];
    const points = [];
    for (let i = 0; i < timestamps.length; i++) {
      const price = closes[i];
      if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
        const dt = new Date(timestamps[i] * 1000);
        const label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        points.push({ d: label, p: Number(price.toFixed(2)) });
      }
    }
    return points.length >= 2 ? points : undefined;
  } catch {
    return undefined;
  }
}

async function fetchFinnhubStock(symbol, category, apiKey) {
  const [quoteRes, metricRes, history1M] = await Promise.all([
    fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(apiKey)}`),
    fetch(`https://finnhub.io/api/v1/stock/metric?symbol=${encodeURIComponent(symbol)}&metric=all&token=${encodeURIComponent(apiKey)}`),
    fetchYahoo1MHistory(symbol),
  ]);

  if (!quoteRes.ok) {
    console.warn(`Quote fetch failed for ${symbol}: HTTP ${quoteRes.status}`);
    return null;
  }

  const q = await quoteRes.json();
  if (!q || !q.c || q.c <= 0) {
    console.warn(`Invalid quote for ${symbol}:`, q);
    return null;
  }

  let m = {};
  if (metricRes.ok) {
    const metricJson = await metricRes.json();
    m = metricJson?.metric || {};
  }

  const currentPrice = Number(q.c.toFixed(2));
  const previousClose = Number((q.pc || q.c).toFixed(2));
  const dailyChange = Number((q.d ?? currentPrice - previousClose).toFixed(2));
  const dailyChangePercent = Number(
    (q.dp ?? (previousClose > 0 ? (dailyChange / previousClose) * 100 : 0)).toFixed(2)
  );

  const beta = m.beta;
  let volatility;
  if (typeof beta === 'number') {
    volatility = beta < 0.85 ? 'turtle' : beta > 1.35 ? 'cheetah' : 'dolphin';
  }

  const peRaw = m.peBasicExclExtraTTM ?? m.peTTM;
  const peRatio = typeof peRaw === 'number' && peRaw > 0 ? Number(peRaw.toFixed(1)) : undefined;
  const marketCapRaw = m.marketCapitalization;
  const marketCap =
    typeof marketCapRaw === 'number' && marketCapRaw > 0
      ? Number((marketCapRaw / 1000).toFixed(1))
      : undefined;

  return {
    ticker: symbol,
    category,
    currentPrice,
    previousClose,
    dailyChange,
    dailyChangePercent,
    quoteTimestamp: typeof q.t === 'number' && q.t > 0 ? q.t : undefined,
    fiftyTwoWeekHigh:
      typeof m['52WeekHigh'] === 'number' ? Number(m['52WeekHigh'].toFixed(2)) : undefined,
    fiftyTwoWeekLow:
      typeof m['52WeekLow'] === 'number' ? Number(m['52WeekLow'].toFixed(2)) : undefined,
    marketCap,
    peRatio,
    dividendYield:
      typeof m.dividendYieldIndicatedAnnual === 'number'
        ? Number(m.dividendYieldIndicatedAnnual.toFixed(2))
        : undefined,
    weeklyGrowthPercent:
      typeof m['5DayPriceReturnDaily'] === 'number'
        ? Number(m['5DayPriceReturnDaily'].toFixed(1))
        : undefined,
    monthlyGrowthPercent:
      history1M && history1M.length >= 2 && history1M[0].p > 0
        ? Number((((currentPrice - history1M[0].p) / history1M[0].p) * 100).toFixed(1))
        : typeof m.monthToDatePriceReturnDaily === 'number'
          ? Number(m.monthToDatePriceReturnDaily.toFixed(1))
          : typeof m['13WeekPriceReturnDaily'] === 'number'
            ? Number((m['13WeekPriceReturnDaily'] / 3).toFixed(1))
            : undefined,
    threeMonthGrowthPercent:
      typeof m['13WeekPriceReturnDaily'] === 'number'
        ? Number(m['13WeekPriceReturnDaily'].toFixed(1))
        : undefined,
    sixMonthGrowthPercent:
      typeof m['26WeekPriceReturnDaily'] === 'number'
        ? Number(m['26WeekPriceReturnDaily'].toFixed(1))
        : undefined,
    yearlyGrowthPercent:
      typeof m['52WeekPriceReturnDaily'] === 'number'
        ? Number(m['52WeekPriceReturnDaily'].toFixed(1))
        : undefined,
    ytdGrowthPercent:
      typeof m.yearToDatePriceReturnDaily === 'number'
        ? Number(m.yearToDatePriceReturnDaily.toFixed(1))
        : undefined,
    history1M,
    volatility,
    updatedAt: new Date().toISOString(),
  };
}

async function main() {
  const apiKey = process.env.FINNHUB_API_KEY;
  const serviceAccountRaw = process.env.FIREBASE_SERVICE_ACCOUNT;

  if (!apiKey) throw new Error('Missing FINNHUB_API_KEY environment variable');
  if (!serviceAccountRaw) throw new Error('Missing FIREBASE_SERVICE_ACCOUNT environment variable');

  const serviceAccount = JSON.parse(serviceAccountRaw);
  const projectId = serviceAccount.project_id;
  if (!projectId) throw new Error('FIREBASE_SERVICE_ACCOUNT is missing project_id');

  const entries = parseCatalogEntries();
  if (entries.length === 0) throw new Error('No stock entries found in stockCatalog.ts');
  console.log(`Syncing ${entries.length} stocks to Firestore project ${projectId}...`);

  const writes = [];
  for (const { ticker, category } of entries) {
    const docData = await fetchFinnhubStock(ticker, category, apiKey);
    if (docData) {
      writes.push({
        update: {
          name: `projects/${projectId}/databases/(default)/documents/stocks/${ticker}`,
          fields: toFirestoreFields(docData),
        },
      });
      console.log(`  ✓ ${ticker}: $${docData.currentPrice} (${docData.dailyChangePercent >= 0 ? '+' : ''}${docData.dailyChangePercent}%)`);
    }
    // Finnhub free tier allows 60 req/min (~2 calls per stock -> 2.1s delay = ~57 calls/min)
    await sleep(2100);
  }

  if (writes.length === 0) {
    throw new Error('No stock quotes fetched from Finnhub; aborting Firestore commit.');
  }

  const accessToken = await getGoogleAccessToken(serviceAccount);
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:commit`;
  const commitRes = await fetch(commitUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ writes }),
  });

  if (!commitRes.ok) {
    const errText = await commitRes.text();
    throw new Error(`Firestore commit failed (${commitRes.status}): ${errText}`);
  }

  console.log(`Successfully updated ${writes.length} stock documents in Firestore.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
