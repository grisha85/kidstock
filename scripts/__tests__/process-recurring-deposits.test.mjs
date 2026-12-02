import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRecurringDepositCommitWrites,
  findDueRecurringDeposits,
} from '../process-recurring-deposits.mjs';
import { fromFirestoreFields, toFirestoreFields } from '../firestore-rest.mjs';

describe('process-recurring-deposits', () => {
  it('selects only enabled, positive-amount configs due on or before today UTC and not yet processed this month', () => {
    const now = new Date('2026-12-15T00:23:00.000Z');
    const due = findDueRecurringDeposits(
      {
        child_due_today: { enabled: true, amount: 25.5, dayOfMonth: 15 },
        child_due_earlier: {
          enabled: true,
          amount: 10,
          dayOfMonth: 1,
          lastProcessedMonth: '2026-11',
        },
        child_already_done: {
          enabled: true,
          amount: 15,
          dayOfMonth: 5,
          lastProcessedMonth: '2026-12',
        },
        child_future_day: { enabled: true, amount: 20, dayOfMonth: 16 },
        child_disabled: { enabled: false, amount: 30, dayOfMonth: 1 },
        child_zero: { enabled: true, amount: 0, dayOfMonth: 1 },
      },
      now
    );

    assert.equal(due.length, 2);
    assert.deepEqual(
      due.map((d) => ({ childId: d.childId, amount: d.amount })),
      [
        { childId: 'child_due_today', amount: 25.5 },
        { childId: 'child_due_earlier', amount: 10 },
      ]
    );
  });

  it('builds atomic Firestore commit writes with preconditions and rounded balances', () => {
    const writes = buildRecurringDepositCommitWrites({
      projectId: 'kidstock-prod',
      familyId: 'fam_parent_example_com',
      familyUpdateTime: '2026-12-01T00:00:00Z',
      childId: 'child_1',
      childData: { cashBalance: 12.34, totalDeposited: 100.1 },
      childUpdateTime: '2026-12-01T00:00:00Z',
      amount: 15.66,
      currentMonth: '2026-12',
      nowIso: '2026-12-15T00:23:00.000Z',
    });

    assert.equal(writes.length, 3);

    // 1. Child balance update
    assert.equal(
      writes[0].update.name,
      'projects/kidstock-prod/databases/(default)/documents/families/fam_parent_example_com/children/child_1'
    );
    assert.deepEqual(writes[0].updateMask.fieldPaths, ['cashBalance', 'totalDeposited']);
    assert.deepEqual(writes[0].currentDocument, { updateTime: '2026-12-01T00:00:00Z' });
    assert.deepEqual(fromFirestoreFields(writes[0].update.fields), {
      cashBalance: 28,
      totalDeposited: 115.76,
    });

    // 2. Idempotent transaction create
    assert.equal(
      writes[1].update.name,
      'projects/kidstock-prod/databases/(default)/documents/families/fam_parent_example_com/transactions/tx_auto_2026-12_child_1'
    );
    assert.deepEqual(writes[1].currentDocument, { exists: false });
    assert.deepEqual(fromFirestoreFields(writes[1].update.fields), {
      id: 'tx_auto_2026-12_child_1',
      timestamp: '2026-12-15T00:23:00.000Z',
      childId: 'child_1',
      type: 'DEPOSIT_CASH',
      totalAmount: 15.66,
      postBalance: 28,
      note: 'Monthly Auto-Allowance (2026-12)',
    });

    // 3. Family lastProcessedMonth update
    assert.equal(
      writes[2].update.name,
      'projects/kidstock-prod/databases/(default)/documents/families/fam_parent_example_com'
    );
    assert.deepEqual(writes[2].updateMask.fieldPaths, [
      'recurringDeposits.child_1.lastProcessedMonth',
      'lastSync',
    ]);
    assert.deepEqual(writes[2].currentDocument, { updateTime: '2026-12-01T00:00:00Z' });
  });

  it('round-trips nested maps and arrays through Firestore REST field helpers', () => {
    const input = {
      currencySymbol: '$',
      recurringDeposits: {
        child_1: {
          enabled: true,
          amount: 20,
          dayOfMonth: 5,
          lastProcessedMonth: '2026-12',
        },
      },
      memberEmails: ['parent@example.com'],
    };

    const encoded = toFirestoreFields(input);
    const decoded = fromFirestoreFields(encoded);
    assert.deepEqual(decoded, input);
  });
});
