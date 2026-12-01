import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { asUser } from '../helpers/api';
import { createAccount, createWorld, seedTransaction, World } from '../helpers/factories';

const NOW = new Date('2026-11-10T12:00:00.000Z');

const scope = (world: World) => ({ userId: world.id, workspaceId: world.workspaceId });

const postTransaction = (world: World, body: Record<string, unknown>) =>
  asUser(world.id).post('/api/transactions', {
    name: 'Item',
    accountId: world.accountId,
    ...body,
  });

const balanceOf = async (world: World, accountId = world.accountId) => {
  const res = await asUser(world.id).get(`/api/accounts/${accountId}`);

  return res.body.data.balance as number;
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('account balance follows its transactions', () => {
  it('adds income and subtracts expenses that already happened', async () => {
    const world = await createWorld();

    await postTransaction(world, {
      type: 'Income',
      amount: 1000,
      date: '2026-11-02',
      categoryId: world.incomeCategoryId,
    });
    await postTransaction(world, {
      type: 'Expense',
      amount: 250.5,
      date: '2026-11-05',
      categoryId: world.expenseCategoryId,
    });

    expect(await balanceOf(world)).toBe(749.5);
  });

  it('does not count a future expense until its day arrives', async () => {
    const world = await createWorld();

    await postTransaction(world, {
      type: 'Expense',
      amount: 80,
      date: '2026-11-25',
      categoryId: world.expenseCategoryId,
    });

    expect(await balanceOf(world)).toBe(0);
  });

  it('restores the balance when the transaction is deleted', async () => {
    const world = await createWorld();
    const created = await postTransaction(world, {
      type: 'Expense',
      amount: 40,
      date: '2026-11-03',
      categoryId: world.expenseCategoryId,
    });

    expect(await balanceOf(world)).toBe(-40);

    await asUser(world.id).delete(`/api/transactions/${created.body.data.transaction._id}`);

    expect(await balanceOf(world)).toBe(0);
  });

  it('recomputes the balance when the amount is edited', async () => {
    const world = await createWorld();
    const created = await postTransaction(world, {
      type: 'Expense',
      amount: 40,
      date: '2026-11-03',
      categoryId: world.expenseCategoryId,
    });

    await asUser(world.id).put(`/api/transactions/${created.body.data.transaction._id}`, {
      amount: 55.25,
    });

    expect(await balanceOf(world)).toBe(-55.25);
  });

  it('moves a transfer between the two accounts without changing their total', async () => {
    const world = await createWorld();
    const otherAccountId = await createAccount(scope(world), { balanceCents: 10000 });

    const res = await asUser(world.id).post('/api/transactions', {
      type: 'Transfer',
      amount: 300,
      date: '2026-11-04',
      fromAccountId: world.accountId,
      toAccountId: otherAccountId,
    });

    expect(res.status).toBe(201);
    expect(await balanceOf(world)).toBe(-300);
    expect(await balanceOf(world, otherAccountId)).toBe(400);
  });

  it('starts from the checkpoint balance, ignoring rows dated before it', async () => {
    const world = await createWorld();
    const accountId = await createAccount(scope(world), {
      balanceCents: 50000,
      checkpointDate: new Date('2026-11-01T00:00:00.000Z'),
    });

    await seedTransaction({
      ...scope(world),
      accountId,
      type: 'Expense',
      amountCents: 9999,
      date: '2026-10-20',
    });
    await postTransaction(world, {
      accountId,
      type: 'Expense',
      amount: 100,
      date: '2026-11-05',
      categoryId: world.expenseCategoryId,
    });

    expect(await balanceOf(world, accountId)).toBe(400);
  });
});

describe('monthly summary', () => {
  it('reports income and expenses of the month and ignores other months', async () => {
    const world = await createWorld();
    const seed = (type: 'Income' | 'Expense', amountCents: number, date: string) =>
      seedTransaction({
        ...scope(world),
        accountId: world.accountId,
        categoryId: type === 'Income' ? world.incomeCategoryId : world.expenseCategoryId,
        type,
        amountCents,
        date,
      });

    await seed('Income', 500000, '2026-11-01');
    await seed('Expense', 12050, '2026-11-30');
    await seed('Expense', 99999, '2026-10-31');
    await seed('Expense', 88888, '2026-12-01');

    const res = await asUser(world.id).get('/api/transactions/summary?year=2026&month=11');

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ monthlyIncome: 5000, monthlyExpenses: 120.5 });
  });

  it('returns zeros for a month with no transactions', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).get('/api/transactions/summary?year=2026&month=3');

    expect(res.body.data).toEqual({ monthlyIncome: 0, monthlyExpenses: 0 });
  });

  it('returns twelve empty buckets for a year with no transactions', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).get('/api/transactions/summary?year=2025');

    expect(res.body.data).toHaveLength(12);
  });

  it('does not count a transfer as income or expense', async () => {
    const world = await createWorld();
    const otherAccountId = await createAccount(scope(world));

    await asUser(world.id).post('/api/transactions', {
      type: 'Transfer',
      amount: 700,
      date: '2026-11-04',
      fromAccountId: world.accountId,
      toAccountId: otherAccountId,
    });

    const res = await asUser(world.id).get('/api/transactions/summary?year=2026&month=11');

    expect(res.body.data).toEqual({ monthlyIncome: 0, monthlyExpenses: 0 });
  });

  it('lists a transfer as neither income nor expense in the list totals', async () => {
    const world = await createWorld();
    const otherAccountId = await createAccount(scope(world));

    await asUser(world.id).post('/api/transactions', {
      type: 'Transfer',
      amount: 700,
      date: '2026-11-04',
      fromAccountId: world.accountId,
      toAccountId: otherAccountId,
    });

    const res = await asUser(world.id).get('/api/transactions?year=2026&month=11');

    expect(res.body.data.totals).toEqual({ income: 0, expenses: 0, net: 0 });
  });

  it('scopes the summary to one account', async () => {
    const world = await createWorld();
    const otherAccountId = await createAccount(scope(world));

    await seedTransaction({
      ...scope(world),
      accountId: world.accountId,
      type: 'Expense',
      amountCents: 1000,
      date: '2026-11-04',
      categoryId: world.expenseCategoryId,
    });
    await seedTransaction({
      ...scope(world),
      accountId: otherAccountId,
      type: 'Expense',
      amountCents: 7000,
      date: '2026-11-04',
      categoryId: world.expenseCategoryId,
    });

    const res = await asUser(world.id).get(
      `/api/transactions/summary?year=2026&month=11&accountId=${otherAccountId}`
    );

    expect(res.body.data.monthlyExpenses).toBe(70);
  });

  it.each([
    ['missing year', 'month=11'],
    ['month 0', 'year=2026&month=0'],
    ['month 13', 'year=2026&month=13'],
    ['two-digit year', 'year=26&month=1'],
  ])('rejects %s with 400', async (_label, query) => {
    const world = await createWorld();
    const res = await asUser(world.id).get(`/api/transactions/summary?${query}`);

    expect(res.status).toBe(400);
  });
});

describe('balance forecast', () => {
  it('adds upcoming income and subtracts upcoming expenses of the month', async () => {
    const world = await createWorld();

    await postTransaction(world, {
      type: 'Income',
      amount: 2000,
      date: '2026-11-20',
      categoryId: world.incomeCategoryId,
    });
    await postTransaction(world, {
      type: 'Expense',
      amount: 500,
      date: '2026-11-28',
      categoryId: world.expenseCategoryId,
    });

    const res = await asUser(world.id).get(
      `/api/accounts/${world.accountId}/forecast?year=2026&month=11`
    );

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      currentBalance: 0,
      expectedIncome: 2000,
      expectedExpenses: 500,
      projectedBalance: 1500,
    });
  });

  it('is just the current balance for a month with nothing scheduled', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).get(
      `/api/accounts/${world.accountId}/forecast?year=2026&month=11`
    );

    expect(res.body.data).toEqual({
      currentBalance: 0,
      expectedIncome: 0,
      expectedExpenses: 0,
      projectedBalance: 0,
    });
  });

  it('rejects a month outside 1-12 with 400', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).get(
      `/api/accounts/${world.accountId}/forecast?year=2026&month=0`
    );

    expect(res.status).toBe(400);
  });

  it('returns 404 for an account of another workspace', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const res = await asUser(world.id).get(
      `/api/accounts/${stranger.accountId}/forecast?year=2026&month=11`
    );

    expect(res.status).toBe(404);
  });
});
