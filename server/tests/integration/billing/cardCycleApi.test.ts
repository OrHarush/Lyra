import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { asUser } from '../helpers/api';
import { createPaymentMethod, createWorld, World } from '../helpers/factories';

const NOW = '2026-11-10T12:00:00.000Z';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(NOW));
});

afterEach(() => {
  vi.useRealTimers();
});

const createCard = async (world: World, billingDay: number) =>
  createPaymentMethod(
    { userId: world.id, workspaceId: world.workspaceId },
    { type: 'Credit Card', billingDay }
  );

const buyOnCard = (world: World, cardId: string, date: string, amount = 100) =>
  asUser(world.id).post('/api/transactions', {
    type: 'Expense',
    name: 'Card purchase',
    amount,
    date,
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
    paymentMethodId: cardId,
  });

const budgetMonthTotal = async (world: World, year: number, month: number) => {
  const res = await asUser(world.id).get(`/api/transactions/summary?year=${year}&month=${month}`);

  return res.body.data.monthlyExpenses as number;
};

const currentBalance = async (world: World) =>
  (await asUser(world.id).get(`/api/accounts/${world.accountId}`)).body.data.balance as number;

describe('payment method validation', () => {
  const create = (world: World, body: Record<string, unknown>) =>
    asUser(world.id).post('/api/payment-methods', body);

  it('creates a credit card with a billing day', async () => {
    const world = await createWorld();
    const res = await create(world, { type: 'Credit Card', name: 'Visa', billingDay: 10 });

    expect(res.status).toBe(201);
    expect(res.body.data.billingDay).toBe(10);
  });

  it.each([
    ['a credit card without a billing day', { type: 'Credit Card', name: 'Visa' }],
    ['billing day 0', { type: 'Credit Card', name: 'Visa', billingDay: 0 }],
    ['billing day 29', { type: 'Credit Card', name: 'Visa', billingDay: 29 }],
    ['a fractional billing day', { type: 'Credit Card', name: 'Visa', billingDay: 10.5 }],
    ['a billing day on a debit card', { type: 'Debit', name: 'Debit', billingDay: 10 }],
    ['a card without a name', { type: 'Credit Card', billingDay: 10 }],
    ['unknown type', { type: 'Barter', name: 'x' }],
    ['last four digits that are not digits', { type: 'Debit', name: 'D', lastFourDigits: 'abcd' }],
  ])('rejects %s with 400', async (_label, body) => {
    const world = await createWorld();
    const res = await create(world, body);

    expect(res.status).toBe(400);
  });

  it('accepts the first and the last allowed billing day', async () => {
    const world = await createWorld();

    expect((await create(world, { type: 'Credit Card', name: 'A', billingDay: 1 })).status).toBe(201);
    expect((await create(world, { type: 'Credit Card', name: 'B', billingDay: 28 })).status).toBe(201);
  });
});

describe('which month a card charge lands in', () => {
  it('puts a purchase made before the billing day into the previous budget month', async () => {
    const world = await createWorld();
    const card = await createCard(world, 10);

    await buyOnCard(world, card, '2026-11-09', 100);

    expect(await budgetMonthTotal(world, 2026, 10)).toBe(100);
    expect(await budgetMonthTotal(world, 2026, 11)).toBe(0);
  });

  it('puts a purchase made on the billing day into the same month', async () => {
    const world = await createWorld();
    const card = await createCard(world, 10);

    await buyOnCard(world, card, '2026-11-10', 100);

    expect(await budgetMonthTotal(world, 2026, 11)).toBe(100);
    expect(await budgetMonthTotal(world, 2026, 10)).toBe(0);
  });

  it('puts a January purchase before the billing day into December of the previous year', async () => {
    const world = await createWorld();
    const card = await createCard(world, 15);

    await buyOnCard(world, card, '2027-01-05', 60);

    expect(await budgetMonthTotal(world, 2026, 12)).toBe(60);
    expect(await budgetMonthTotal(world, 2027, 1)).toBe(0);
  });

  it('lists the purchase under the budget month filter, not the calendar month', async () => {
    const world = await createWorld();
    const card = await createCard(world, 10);

    await buyOnCard(world, card, '2026-11-09', 100);

    const october = await asUser(world.id).get('/api/transactions?year=2026&month=10');
    const november = await asUser(world.id).get('/api/transactions?year=2026&month=11');

    expect(october.body.data.data).toHaveLength(1);
    expect(november.body.data.data).toHaveLength(0);
  });

  it('keeps a billing day of 28 consistent through February of a leap year', async () => {
    const world = await createWorld();
    const card = await createCard(world, 28);

    await buyOnCard(world, card, '2028-02-29', 50);

    expect(await budgetMonthTotal(world, 2028, 2)).toBe(50);
  });
});

describe('when the card charge reaches the account balance', () => {
  it('already hit the balance if the billing day passed', async () => {
    const world = await createWorld();
    const card = await createCard(world, 10);

    await buyOnCard(world, card, '2026-11-09', 100);

    expect(await currentBalance(world)).toBe(-100);
  });

  it('waits for the next billing day when the purchase is made on the billing day', async () => {
    const world = await createWorld();
    const card = await createCard(world, 10);

    await buyOnCard(world, card, '2026-11-10', 100);

    expect(await currentBalance(world)).toBe(0);
  });

  it('shows up in the forecast of the month it belongs to', async () => {
    const world = await createWorld();
    const card = await createCard(world, 10);

    await buyOnCard(world, card, '2026-11-20', 300);

    const res = await asUser(world.id).get(
      `/api/accounts/${world.accountId}/forecast?year=2026&month=11`
    );

    expect(res.body.data).toMatchObject({ expectedExpenses: 300, projectedBalance: -300 });
  });

  it('leaves the purchase out of the forecast of the month before it', async () => {
    const world = await createWorld();
    const card = await createCard(world, 10);

    await buyOnCard(world, card, '2026-11-20', 300);

    const res = await asUser(world.id).get(
      `/api/accounts/${world.accountId}/forecast?year=2026&month=10`
    );

    expect(res.body.data.expectedExpenses).toBe(0);
  });
});

describe('changing the billing day of a card', () => {
  it('regroups existing purchases by the new billing day', async () => {
    const world = await createWorld();
    const card = await createCard(world, 10);

    await buyOnCard(world, card, '2026-11-09', 100);
    expect(await budgetMonthTotal(world, 2026, 10)).toBe(100);

    await asUser(world.id).put(`/api/payment-methods/${card}`, { billingDay: 5 });

    expect(await budgetMonthTotal(world, 2026, 10)).toBe(0);
    expect(await budgetMonthTotal(world, 2026, 11)).toBe(100);
  });

  it('rejects a billing day update outside 1-28 with 400', async () => {
    const world = await createWorld();
    const card = await createCard(world, 10);
    const res = await asUser(world.id).put(`/api/payment-methods/${card}`, { billingDay: 31 });

    expect(res.status).toBe(400);
  });

  it('answers 404 for a card of another workspace', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const card = await createCard(stranger, 10);
    const res = await asUser(world.id).put(`/api/payment-methods/${card}`, { billingDay: 5 });

    expect(res.status).toBe(404);
  });
});
