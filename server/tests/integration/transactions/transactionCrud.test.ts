import { describe, expect, it } from 'vitest';

import Transaction from '../../../src/models/Transaction';
import { asUser } from '../helpers/api';
import {
  createAccount,
  createCategory,
  createPaymentMethod,
  createWorld,
  seedTransaction,
  World,
} from '../helpers/factories';

const scope = (world: World) => ({ userId: world.id, workspaceId: world.workspaceId });

const expenseBody = (world: World, overrides: Record<string, unknown> = {}) => ({
  type: 'Expense',
  name: 'Lunch',
  amount: 10,
  date: '2026-11-03',
  accountId: world.accountId,
  categoryId: world.expenseCategoryId,
  ...overrides,
});

const create = (world: World, overrides: Record<string, unknown> = {}) =>
  asUser(world.id).post('/api/transactions', expenseBody(world, overrides));

describe('amount precision', () => {
  it('stores whole agorot and does not leak float noise back to the client', async () => {
    const world = await createWorld();
    const res = await create(world, { amount: 0.1 + 0.2 });
    const stored = await Transaction.findById(res.body.data.transaction._id).lean();

    expect(stored?.amount).toBe(30);
    expect(res.body.data.transaction.amount).toBe(0.3);
  });

  it('rounds half an agora up', async () => {
    const world = await createWorld();
    const res = await create(world, { amount: 1.005 });

    expect(res.body.data.transaction.amount).toBe(1.01);
  });

  it('keeps the sum of many small expenses exact', async () => {
    const world = await createWorld();

    for (let i = 0; i < 10; i++) {
      await create(world, { amount: 0.1, date: '2026-11-01' });
    }

    const res = await asUser(world.id).get('/api/transactions?year=2026&month=11');

    expect(res.body.data.totals.expenses).toBe(1);
  });

  it('round-trips the largest accepted amount', async () => {
    const world = await createWorld();
    const res = await create(world, { amount: 999_999_999 });

    expect(res.status).toBe(201);
    expect(res.body.data.transaction.amount).toBe(999_999_999);
  });
});

describe('validation', () => {
  it.each([
    ['zero amount', { amount: 0 }],
    ['negative amount', { amount: -5 }],
    ['amount above the limit', { amount: 1_000_000_000 }],
    ['string amount', { amount: '10' }],
    ['missing date', { date: undefined }],
    ['missing name on an expense', { name: undefined }],
    ['missing category on an expense', { categoryId: undefined }],
    ['missing account on an expense', { accountId: undefined }],
    ['malformed category id', { categoryId: 'not-an-id' }],
    ['unknown type', { type: 'Refund' }],
    ['name over 50 characters', { name: 'x'.repeat(51) }],
    ['note over 200 characters', { note: 'x'.repeat(201) }],
  ])('rejects %s with 400', async (_label, overrides) => {
    const world = await createWorld();
    const res = await create(world, overrides);

    expect(res.status).toBe(400);
  });

  it('rejects a transfer to the same account with 400', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/transactions', {
      type: 'Transfer',
      amount: 5,
      date: '2026-11-03',
      fromAccountId: world.accountId,
      toAccountId: world.accountId,
    });

    expect(res.status).toBe(400);
  });

  it('rejects a transfer that names a category with 400', async () => {
    const world = await createWorld();
    const other = await createAccount(scope(world));
    const res = await asUser(world.id).post('/api/transactions', {
      type: 'Transfer',
      amount: 5,
      date: '2026-11-03',
      fromAccountId: world.accountId,
      toAccountId: other,
      categoryId: world.expenseCategoryId,
    });

    expect(res.status).toBe(400);
  });

  it('rejects an income category on an expense with 400', async () => {
    const world = await createWorld();
    const res = await create(world, { categoryId: world.incomeCategoryId });

    expect(res.status).toBe(400);
  });

  it('accepts a savings category on an expense', async () => {
    const world = await createWorld();
    const savings = await createCategory(scope(world), 'Savings');
    const res = await create(world, { categoryId: savings });

    expect(res.status).toBe(201);
  });

  it('rejects a category from another workspace with 400', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const res = await create(world, { categoryId: stranger.expenseCategoryId });

    expect(res.status).toBe(400);
  });

  // The service checks the category against the workspace but never the account, so a
  // transaction can be written onto (and move the balance of) a stranger's account.
  it.fails('rejects an account from another workspace', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const res = await create(world, { accountId: stranger.accountId });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  it('returns 400 for a malformed id and 404 for an unknown one', async () => {
    const world = await createWorld();

    expect((await asUser(world.id).get('/api/transactions/not-an-id')).status).toBe(400);
    expect((await asUser(world.id).get('/api/transactions/64b7f0c2a1b2c3d4e5f60718')).status).toBe(
      404
    );
  });

  it('hides another workspace transaction behind 404', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const id = await seedTransaction({
      ...scope(stranger),
      accountId: stranger.accountId,
      categoryId: stranger.expenseCategoryId,
      type: 'Expense',
      amountCents: 100,
      date: '2026-11-01',
    });

    expect((await asUser(world.id).get(`/api/transactions/${id}`)).status).toBe(404);
    expect((await asUser(world.id).delete(`/api/transactions/${id}`)).status).toBe(404);
    expect((await asUser(world.id).put(`/api/transactions/${id}`, { amount: 1 })).status).toBe(404);
  });
});

describe('currency handling', () => {
  it('defaults accounts to ILS and keeps an explicit currency', async () => {
    const world = await createWorld();
    const plain = await asUser(world.id).post('/api/accounts', { name: 'Plain', balance: 100.1 });
    const dollars = await asUser(world.id).post('/api/accounts', {
      name: 'Dollars',
      balance: 5,
      currency: 'USD',
    });

    expect(plain.body.data.currency).toBe('ILS');
    expect(plain.body.data.balance).toBe(100.1);
    expect(dollars.body.data.currency).toBe('USD');
  });

  it('rejects an account balance outside the allowed range with 400', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/accounts', { name: 'Huge', balance: 1e12 });

    expect(res.status).toBe(400);
  });
});

describe('deleting an account that has transactions', () => {
  it('refuses to delete the only account', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).delete(`/api/accounts/${world.accountId}`);

    expect(res.status).toBe(400);
  });

  it('moves the transactions to the other account when only two exist', async () => {
    const world = await createWorld();
    const other = await createAccount(scope(world));

    await create(world, { amount: 30 });

    const res = await asUser(world.id).delete(`/api/accounts/${world.accountId}`);
    const moved = await Transaction.find({ workspaceId: world.workspaceId }).lean();

    expect(res.status).toBe(200);
    expect(moved.map(tx => tx.account?.toString())).toEqual([other]);
  });

  it('demands a replacement when three or more accounts exist', async () => {
    const world = await createWorld();

    await createAccount(scope(world));
    await createAccount(scope(world));
    await create(world);

    const res = await asUser(world.id).delete(`/api/accounts/${world.accountId}`);

    expect(res.status).toBe(400);
  });

  it('moves transactions to the chosen replacement and carries the balance over', async () => {
    const world = await createWorld();

    await createAccount(scope(world));
    const target = await createAccount(scope(world), { balanceCents: 1000 });

    await create(world, { amount: 4, date: '2026-01-05' });
    await asUser(world.id).delete(`/api/accounts/${world.accountId}`, { replacementId: target });

    const res = await asUser(world.id).get(`/api/accounts/${target}`);

    expect(res.body.data.balance).toBe(6);
  });

  it('drops transfers that would become a transfer to the same account', async () => {
    const world = await createWorld();
    const other = await createAccount(scope(world));

    await asUser(world.id).post('/api/transactions', {
      type: 'Transfer',
      amount: 50,
      date: '2026-01-05',
      fromAccountId: world.accountId,
      toAccountId: other,
    });
    await asUser(world.id).delete(`/api/accounts/${world.accountId}`);

    expect(await Transaction.countDocuments({ workspaceId: world.workspaceId })).toBe(0);
  });

  it('returns 400 for a malformed replacement id', async () => {
    const world = await createWorld();

    await createAccount(scope(world));
    await createAccount(scope(world));
    await create(world);

    const res = await asUser(world.id).delete(`/api/accounts/${world.accountId}`, {
      replacementId: 'zzz',
    });

    expect(res.status).toBe(400);
  });
});

describe('deleting a payment method that has transactions', () => {
  it('refuses to delete the only payment method', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).delete(`/api/payment-methods/${world.bankId}`);

    expect(res.status).toBe(400);
  });

  it('reassigns transactions to the other method when only two exist', async () => {
    const world = await createWorld();
    const cash = await createPaymentMethod(scope(world), { type: 'Cash' });

    await create(world, { paymentMethodId: world.bankId });

    const res = await asUser(world.id).delete(`/api/payment-methods/${world.bankId}`);
    const rows = await Transaction.find({ workspaceId: world.workspaceId }).lean();

    expect(res.status).toBe(200);
    expect(rows[0].paymentMethod?.toString()).toBe(cash);
  });

  it('demands a replacement when three or more methods exist', async () => {
    const world = await createWorld();

    await createPaymentMethod(scope(world), { type: 'Cash' });
    await createPaymentMethod(scope(world), { type: 'Credit Card' });
    await create(world, { paymentMethodId: world.bankId });

    const res = await asUser(world.id).delete(`/api/payment-methods/${world.bankId}`);

    expect(res.status).toBe(400);
  });

  it('deletes freely when no transaction uses the method', async () => {
    const world = await createWorld();

    await createPaymentMethod(scope(world), { type: 'Cash' });

    const res = await asUser(world.id).delete(`/api/payment-methods/${world.bankId}`);

    expect(res.status).toBe(200);
  });
});

describe('deleting a category that has transactions', () => {
  // Either refusing or reassigning is acceptable; leaving rows that point at a category that
  // no longer exists is not, because every summary groups by category type.
  it.fails('never leaves a transaction pointing at a category that no longer exists', async () => {
    const world = await createWorld();

    await create(world);

    const res = await asUser(world.id).delete(`/api/categories/${world.expenseCategoryId}`);
    const row = await Transaction.findOne({ workspaceId: world.workspaceId }).lean();
    const rejected = res.status >= 400 && res.status < 500;
    const stillResolves = row?.category?.toString() !== world.expenseCategoryId;

    expect(rejected || stillResolves).toBe(true);
  });

  it('rejects a Savings category created without a goal with 400', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/categories', { name: 'Pot', type: 'Savings' });

    expect(res.status).toBe(400);
  });

  // The unique index violation surfaces as a 500 instead of a client error.
  it.fails('rejects a duplicate category name and type with a 4xx', async () => {
    const world = await createWorld();

    await asUser(world.id).post('/api/categories', { name: 'Food', type: 'Expense' });
    const res = await asUser(world.id).post('/api/categories', { name: 'Food', type: 'Expense' });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });
});
