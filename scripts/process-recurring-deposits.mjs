import { pathToFileURL } from 'node:url';
import {
  formatFieldPath,
  fromFirestoreFields,
  getGoogleAccessToken,
  toFirestoreFields,
} from './firestore-rest.mjs';

export function getUtcDateInfo(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return {
    currentMonth: `${year}-${month}`,
    todayDay: now.getUTCDate(),
    nowIso: now.toISOString(),
  };
}

export function findDueRecurringDeposits(recurringDeposits, now = new Date()) {
  if (!recurringDeposits || typeof recurringDeposits !== 'object') return [];
  const { currentMonth, todayDay } = getUtcDateInfo(now);
  const due = [];

  for (const [childId, cfg] of Object.entries(recurringDeposits)) {
    if (!cfg || cfg.enabled !== true) continue;
    const amount = Number(cfg.amount);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    const dayOfMonth = Math.min(28, Math.max(1, Math.floor(Number(cfg.dayOfMonth) || 1)));
    if (todayDay < dayOfMonth) continue;
    if (cfg.lastProcessedMonth === currentMonth) continue;

    due.push({
      childId,
      amount: Number(amount.toFixed(2)),
      dayOfMonth,
      config: cfg,
    });
  }

  return due;
}

export function buildRecurringDepositCommitWrites({
  projectId,
  familyId,
  familyUpdateTime,
  childId,
  childData,
  childUpdateTime,
  amount,
  currentMonth,
  nowIso,
}) {
  const docBase = `projects/${projectId}/databases/(default)/documents`;
  const prevCash = Number(childData?.cashBalance) || 0;
  const prevTotalDeposited = Number(childData?.totalDeposited) || 0;
  const newCash = Number((prevCash + amount).toFixed(2));
  const newTotalDeposited = Number((prevTotalDeposited + amount).toFixed(2));
  const txId = `tx_auto_${currentMonth}_${childId}`;

  return [
    {
      update: {
        name: `${docBase}/families/${familyId}/children/${childId}`,
        fields: toFirestoreFields({
          cashBalance: newCash,
          totalDeposited: newTotalDeposited,
        }),
      },
      updateMask: { fieldPaths: ['cashBalance', 'totalDeposited'] },
      ...(childUpdateTime ? { currentDocument: { updateTime: childUpdateTime } } : {}),
    },
    {
      update: {
        name: `${docBase}/families/${familyId}/transactions/${txId}`,
        fields: toFirestoreFields({
          id: txId,
          timestamp: nowIso,
          childId,
          type: 'DEPOSIT_CASH',
          totalAmount: amount,
          postBalance: newCash,
          note: `Monthly Auto-Allowance (${currentMonth})`,
        }),
      },
      currentDocument: { exists: false },
    },
    {
      update: {
        name: `${docBase}/families/${familyId}`,
        fields: toFirestoreFields({
          recurringDeposits: {
            [childId]: {
              lastProcessedMonth: currentMonth,
            },
          },
          lastSync: nowIso,
        }),
      },
      updateMask: {
        fieldPaths: [
          formatFieldPath(['recurringDeposits', childId, 'lastProcessedMonth']),
          'lastSync',
        ],
      },
      ...(familyUpdateTime ? { currentDocument: { updateTime: familyUpdateTime } } : {}),
    },
  ];
}

async function listAllFamilyDocs(projectId, accessToken) {
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/families`;
  const docs = [];
  let pageToken = '';

  do {
    const url = new URL(baseUrl);
    url.searchParams.set('pageSize', '200');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Failed to list families (${res.status}): ${errText}`);
    }
    const json = await res.json();
    if (Array.isArray(json.documents)) {
      docs.push(...json.documents);
    }
    pageToken = json.nextPageToken || '';
  } while (pageToken);

  return docs;
}

async function fetchDocument(docName, accessToken) {
  const res = await fetch(`https://firestore.googleapis.com/v1/${docName}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to fetch ${docName} (${res.status}): ${errText}`);
  }
  return res.json();
}

export async function processAllRecurringDeposits({ projectId, accessToken, now = new Date() }) {
  const { currentMonth, nowIso } = getUtcDateInfo(now);
  const familyDocs = await listAllFamilyDocs(projectId, accessToken);
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:commit`;

  let creditedCount = 0;
  let skippedCount = 0;

  for (const familyDoc of familyDocs) {
    const familyId = familyDoc.name.split('/').pop();
    const familyData = fromFirestoreFields(familyDoc.fields || {});
    const dueList = findDueRecurringDeposits(familyData.recurringDeposits, now);
    if (dueList.length === 0) continue;

    let currentFamilyUpdateTime = familyDoc.updateTime;

    for (const { childId, amount } of dueList) {
      const childDocName = `projects/${projectId}/databases/(default)/documents/families/${familyId}/children/${childId}`;
      const childDoc = await fetchDocument(childDocName, accessToken);
      if (!childDoc) {
        console.warn(`  ⚠ Skipping missing child ${familyId}/${childId}`);
        skippedCount++;
        continue;
      }

      const childData = fromFirestoreFields(childDoc.fields || {});
      const writes = buildRecurringDepositCommitWrites({
        projectId,
        familyId,
        familyUpdateTime: currentFamilyUpdateTime,
        childId,
        childData,
        childUpdateTime: childDoc.updateTime,
        amount,
        currentMonth,
        nowIso,
      });

      const commitRes = await fetch(commitUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ writes }),
      });

      if (commitRes.status === 409 || commitRes.status === 400) {
        const errText = await commitRes.text();
        if (errText.includes('ALREADY_EXISTS') || errText.includes('FAILED_PRECONDITION')) {
          console.warn(
            `  ↷ Skipping ${familyId}/${childId} for ${currentMonth} (already processed or concurrent update).`
          );
          skippedCount++;
          continue;
        }
        throw new Error(`Firestore commit failed (${commitRes.status}): ${errText}`);
      }

      if (!commitRes.ok) {
        const errText = await commitRes.text();
        throw new Error(`Firestore commit failed (${commitRes.status}): ${errText}`);
      }

      const commitJson = await commitRes.json();
      const updatedFamilyTime = commitJson.writeResults?.[2]?.updateTime;
      if (updatedFamilyTime) {
        currentFamilyUpdateTime = updatedFamilyTime;
      }

      creditedCount++;
      console.log(
        `  ✓ Credited $${amount.toFixed(2)} to ${familyId}/${childId} (${currentMonth})`
      );
    }
  }

  return { familyCount: familyDocs.length, creditedCount, skippedCount };
}

async function main() {
  const serviceAccountRaw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccountRaw) throw new Error('Missing FIREBASE_SERVICE_ACCOUNT environment variable');

  const serviceAccount = JSON.parse(serviceAccountRaw);
  const projectId = serviceAccount.project_id;
  if (!projectId) throw new Error('FIREBASE_SERVICE_ACCOUNT is missing project_id');

  const accessToken = await getGoogleAccessToken(serviceAccount);
  const { currentMonth } = getUtcDateInfo();
  console.log(`Checking recurring deposits for ${currentMonth} (UTC) in project ${projectId}...`);

  const summary = await processAllRecurringDeposits({ projectId, accessToken });
  console.log(
    `Recurring deposits complete: ${summary.creditedCount} credited, ${summary.skippedCount} skipped across ${summary.familyCount} families.`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
