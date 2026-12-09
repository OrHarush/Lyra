import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Budget from '../../../src/models/Budget';
import { asUser } from '../helpers/api';
import { createCategory, createWorld, World } from '../helpers/factories';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-10T12:00:00.000Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

const budgetBody = (world: World, overrides: Record<string, unknown> = {}) => ({
  categoryId: world.expenseCategoryId,
  year: 2026,
  month: 11,
  limit: 1500,
  ...overrides,
});

describe('budgets', () => {
  it('stores the limit in agorot and the month zero-based, and returns the month asked for', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/budgets', budgetBody(world, { limit: 0.1 + 0.2 }));
    const stored = await Budget.findById(res.body.data._id).lean();

    expect(res.status).toBe(201);
    expect(stored).toMatchObject({ month: 10, year: 2026, limit: 30 });

    const list = await asUser(world.id).get('/api/budgets?year=2026&month=11');

    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].limit).toBe(0.3);
  });

  it('keeps January and December in their own year', async () => {
    const world = await createWorld();

    await asUser(world.id).post('/api/budgets', budgetBody(world, { month: 1 }));
    await asUser(world.id).post('/api/budgets', budgetBody(world, { month: 12 }));

    expect((await asUser(world.id).get('/api/budgets?year=2026&month=1')).body.data).toHaveLength(1);
    expect((await asUser(world.id).get('/api/budgets?year=2026&month=12')).body.data).toHaveLength(1);
    expect((await asUser(world.id).get('/api/budgets?year=2027&month=1')).body.data).toHaveLength(0);
  });

  it('allows one budget per category and month, but another category or month is fine', async () => {
    const world = await createWorld();
    const other = await createCategory(
      { userId: world.id, workspaceId: world.workspaceId },
      'Expense'
    );

    expect((await asUser(world.id).post('/api/budgets', budgetBody(world))).status).toBe(201);
    expect((await asUser(world.id).post('/api/budgets', budgetBody(world))).status).toBe(400);
    expect(
      (await asUser(world.id).post('/api/budgets', budgetBody(world, { categoryId: other }))).status
    ).toBe(201);
    expect((await asUser(world.id).post('/api/budgets', budgetBody(world, { month: 12 }))).status).toBe(
      201
    );
  });

  it.each([
    ['month 0', { month: 0 }],
    ['month 13', { month: 13 }],
    ['year 1999', { year: 1999 }],
    ['year 2101', { year: 2101 }],
    ['fractional month', { month: 1.5 }],
    ['zero limit', { limit: 0 }],
    ['negative limit', { limit: -10 }],
    ['malformed category id', { categoryId: 'x' }],
  ])('rejects %s with 400', async (_label, overrides) => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/budgets', budgetBody(world, overrides));

    expect(res.status).toBe(400);
  });

  it('rejects a budget for a category of another workspace', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const res = await asUser(world.id).post(
      '/api/budgets',
      budgetBody(world, { categoryId: stranger.expenseCategoryId })
    );

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  it('creates a bulk range, skipping months that already have a budget', async () => {
    const world = await createWorld();

    await asUser(world.id).post('/api/budgets', budgetBody(world, { month: 11 }));

    const res = await asUser(world.id).post('/api/budgets/bulk', {
      categoryId: world.expenseCategoryId,
      year: 2026,
      startMonth: 10,
      endMonth: 12,
      limit: 200,
    });

    expect(res.status).toBe(201);
    expect(res.body.data).toHaveLength(2);
    expect(await Budget.countDocuments({ workspaceId: world.workspaceId })).toBe(3);
  });

  it('rejects a bulk range that is reversed or already fully covered', async () => {
    const world = await createWorld();
    const body = {
      categoryId: world.expenseCategoryId,
      year: 2026,
      startMonth: 3,
      endMonth: 4,
      limit: 10,
    };

    expect(
      (await asUser(world.id).post('/api/budgets/bulk', { ...body, startMonth: 5, endMonth: 2 })).status
    ).toBe(400);

    await asUser(world.id).post('/api/budgets/bulk', body);

    expect((await asUser(world.id).post('/api/budgets/bulk', body)).status).toBe(400);
  });

  it('updates and deletes a budget, and answers 404 for another workspace', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const created = await asUser(world.id).post('/api/budgets', budgetBody(world));
    const id = created.body.data._id;

    const updated = await asUser(world.id).put(`/api/budgets/${id}`, { limit: 99.99 });

    expect(updated.body.data.limit).toBe(99.99);
    expect((await asUser(stranger.id).put(`/api/budgets/${id}`, { limit: 5 })).status).toBe(404);
    expect((await asUser(stranger.id).delete(`/api/budgets/${id}`)).status).toBe(404);
    expect((await asUser(world.id).delete(`/api/budgets/${id}`)).status).toBe(200);
    expect((await asUser(world.id).get(`/api/budgets/${id}`)).status).toBe(404);
  });

  it('accepts a query with only a year, which covers the whole year', async () => {
    const world = await createWorld();

    expect((await asUser(world.id).get('/api/budgets?year=2026')).status).toBe(200);
  });

  it('rejects a query without a year with 400', async () => {
    const world = await createWorld();

    expect((await asUser(world.id).get('/api/budgets?month=3')).status).toBe(400);
  });
});

describe('spending against a budget when the category of a transaction changes', () => {
  const spend = (world: World, categoryId: string, date: string, amount: number) =>
    asUser(world.id).post('/api/transactions', {
      type: 'Expense',
      name: 'Shop',
      amount,
      date,
      accountId: world.accountId,
      categoryId,
    });

  const spentIn = async (world: World, categoryId: string, year: number, month: number) => {
    const res = await asUser(world.id).get(
      `/api/transactions?year=${year}&month=${month}&categoryIds=${categoryId}`
    );

    return res.body.data.totals.expenses as number;
  };

  it('moves the spend from the old category to the new one', async () => {
    const world = await createWorld();
    const groceries = await createCategory(
      { userId: world.id, workspaceId: world.workspaceId },
      'Expense'
    );
    const created = await spend(world, world.expenseCategoryId, '2026-11-12', 80.25);

    await asUser(world.id).put(`/api/transactions/${created.body.data.transaction._id}`, {
      categoryId: groceries,
    });

    expect(await spentIn(world, world.expenseCategoryId, 2026, 11)).toBe(0);
    expect(await spentIn(world, groceries, 2026, 11)).toBe(80.25);
  });

  it('counts the last and first day of the budget period in their own months', async () => {
    const world = await createWorld();

    await spend(world, world.expenseCategoryId, '2026-11-30', 10);
    await spend(world, world.expenseCategoryId, '2026-12-01', 20);
    await spend(world, world.expenseCategoryId, '2026-10-31', 40);

    expect(await spentIn(world, world.expenseCategoryId, 2026, 11)).toBe(10);
    expect(await spentIn(world, world.expenseCategoryId, 2026, 12)).toBe(20);
    expect(await spentIn(world, world.expenseCategoryId, 2026, 10)).toBe(40);
  });

  it('reports a month with no spending as zero, not missing', async () => {
    const world = await createWorld();

    expect(await spentIn(world, world.expenseCategoryId, 2026, 6)).toBe(0);
  });
});

describe('goals', () => {
  const goalBody = (overrides: Record<string, unknown> = {}) => ({
    name: 'Vacation',
    targetAmount: 12000,
    targetDate: '2027-06-01',
    initialAmount: 1000.1,
    ...overrides,
  });

  it('creates the goal together with its savings category and returns amounts in shekels', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/goals', goalBody());

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      targetAmount: 12000,
      initialAmount: 1000.1,
      category: { type: 'Savings', name: 'Vacation' },
    });
  });

  it('computes progress from the initial amount and savings transactions, exact to the agora', async () => {
    const world = await createWorld();
    const goal = await asUser(world.id).post('/api/goals', goalBody({ initialAmount: 100 }));
    const categoryId = goal.body.data.category._id;

    await asUser(world.id).post('/api/transactions', {
      type: 'Expense',
      name: 'Save',
      amount: 25.1,
      date: '2026-11-02',
      accountId: world.accountId,
      categoryId,
    });
    await asUser(world.id).post('/api/transactions', {
      type: 'Expense',
      name: 'Save',
      amount: 0.2,
      date: '2026-11-03',
      accountId: world.accountId,
      categoryId,
    });

    const list = await asUser(world.id).get('/api/goals');

    expect(list.body.data[0].currentValue).toBe(125.3);
  });

  it('rejects a duplicate goal name regardless of case', async () => {
    const world = await createWorld();

    await asUser(world.id).post('/api/goals', goalBody());
    const res = await asUser(world.id).post('/api/goals', goalBody({ name: 'vacation' }));

    expect(res.status).toBe(400);
  });

  it.each([
    ['zero target', { targetAmount: 0 }],
    ['negative target', { targetAmount: -5 }],
    ['past target date', { targetDate: '2026-11-09' }],
    ['missing target date', { targetDate: undefined }],
    ['negative initial amount', { initialAmount: -1 }],
    ['return above 20%', { expectedAnnualReturn: 25 }],
    ['malformed colour', { color: 'red' }],
    ['empty name', { name: '' }],
  ])('rejects %s with 400', async (_label, overrides) => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/goals', goalBody(overrides));

    expect(res.status).toBe(400);
  });

  it('accepts today as the target date', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/goals', goalBody({ targetDate: '2026-11-10' }));

    expect(res.status).toBe(201);
  });

  it('refuses to delete a goal and its category while the category has transactions', async () => {
    const world = await createWorld();
    const goal = await asUser(world.id).post('/api/goals', goalBody());

    await asUser(world.id).post('/api/transactions', {
      type: 'Expense',
      name: 'Save',
      amount: 5,
      date: '2026-11-02',
      accountId: world.accountId,
      categoryId: goal.body.data.category._id,
    });

    const res = await asUser(world.id).delete(`/api/goals/${goal.body.data._id}?keepCategory=false`);

    expect(res.status).toBe(400);
  });

  it('hides a goal of another workspace behind 404', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const goal = await asUser(stranger.id).post('/api/goals', goalBody());

    expect((await asUser(world.id).get(`/api/goals/${goal.body.data._id}`)).status).toBe(404);
  });
});
