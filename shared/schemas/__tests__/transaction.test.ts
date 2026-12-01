import { describe, expect, it } from 'vitest';

import { CreateTransactionSchema, TransactionFormSchema } from '../transaction';

const accountId = '507f1f77bcf86cd799439011';
const otherId = '507f1f77bcf86cd799439012';

const validExpense = {
  type: 'Expense',
  name: 'Groceries',
  amount: 50,
  date: '2024-01-15',
  accountId,
  categoryId: otherId,
};

const validTransfer = {
  type: 'Transfer',
  amount: 200,
  date: '2024-01-15',
  fromAccountId: accountId,
  toAccountId: otherId,
};

const isValid = (payload: object) => CreateTransactionSchema.safeParse(payload).success;

describe('CreateTransactionSchema — Expense', () => {
  it('accepts a valid Expense with name, accountId, categoryId and date', () => {
    expect(isValid(validExpense)).toBe(true);
  });

  it('rejects Expense missing name', () => {
    expect(isValid({ ...validExpense, name: undefined })).toBe(false);
  });

  it('rejects Expense missing accountId', () => {
    expect(isValid({ ...validExpense, accountId: undefined })).toBe(false);
  });

  it('rejects Expense missing categoryId', () => {
    expect(isValid({ ...validExpense, categoryId: undefined })).toBe(false);
  });

  it('rejects Expense missing date', () => {
    expect(isValid({ ...validExpense, date: undefined })).toBe(false);
  });

  it('rejects amount = 0', () => {
    expect(isValid({ ...validExpense, amount: 0 })).toBe(false);
  });
});

describe('CreateTransactionSchema — Transfer', () => {
  it('accepts a valid Transfer with fromAccountId and toAccountId', () => {
    expect(isValid(validTransfer)).toBe(true);
  });

  it('rejects Transfer with the same fromAccountId and toAccountId', () => {
    expect(isValid({ ...validTransfer, toAccountId: accountId })).toBe(false);
  });

  it('rejects Transfer with a categoryId', () => {
    expect(isValid({ ...validTransfer, categoryId: accountId })).toBe(false);
  });
});

const validRecurringForm = {
  type: 'Expense',
  name: 'Rent',
  amount: 100,
  recurrence: 'Monthly',
  startDate: '2024-01-01',
  account: accountId,
  category: otherId,
};

const isValidForm = (payload: object) => TransactionFormSchema.safeParse(payload).success;

describe('TransactionFormSchema — Recurring', () => {
  it('accepts a valid recurring Expense with startDate', () => {
    expect(isValidForm(validRecurringForm)).toBe(true);
  });

  it('rejects recurring Expense missing startDate', () => {
    expect(isValidForm({ ...validRecurringForm, startDate: undefined })).toBe(false);
  });

  it('rejects endDate before startDate', () => {
    expect(isValidForm({ ...validRecurringForm, startDate: '2024-06-01', endDate: '2024-01-01' })).toBe(
      false
    );
  });
});
