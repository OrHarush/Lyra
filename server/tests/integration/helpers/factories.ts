import { Types } from 'mongoose';

import Account from '../../../src/models/Account';
import Category from '../../../src/models/Category';
import PaymentMethod from '../../../src/models/PaymentMethod';
import Transaction from '../../../src/models/Transaction';
import User from '../../../src/models/User';
import WorkspaceMember from '../../../src/models/WorkspaceMember';
import { createPersonalWorkspaceForNewUser } from '../../../src/services/workspaceService';

let sequence = 0;
const next = () => ++sequence;

export interface TestUser {
  id: string;
  email: string;
  workspaceId: string;
}

export const createUser = async (overrides: { email?: string } = {}): Promise<TestUser> => {
  const n = next();
  const email = overrides.email ?? `user${n}@example.com`;
  const user = await User.create({ email, name: `User ${n}` });
  const workspaceId = await createPersonalWorkspaceForNewUser(user._id.toString());

  return { id: user._id.toString(), email, workspaceId: workspaceId.toString() };
};

export const addMember = async (workspaceId: string, userId: string, role: 'owner' | 'member') =>
  WorkspaceMember.create({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    role,
  });

interface Scope {
  userId: string;
  workspaceId: string;
}

export const createAccount = async (
  { userId, workspaceId }: Scope,
  overrides: { name?: string; balanceCents?: number; isPrimary?: boolean; checkpointDate?: Date } = {}
) => {
  const balance = overrides.balanceCents ?? 0;
  const account = await Account.create({
    name: overrides.name ?? `Account ${next()}`,
    balance,
    checkpointBalance: balance,
    checkpointDate: overrides.checkpointDate ?? new Date('2020-01-01T00:00:00.000Z'),
    isPrimary: overrides.isPrimary ?? false,
    userId: new Types.ObjectId(userId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  return account._id.toString();
};

export const createCategory = async (
  { userId, workspaceId }: Scope,
  type: 'Income' | 'Expense' | 'Savings' = 'Expense',
  name?: string
) => {
  const category = await Category.create({
    name: name ?? `${type} ${next()}`,
    type,
    color: '#000000',
    icon: 'x',
    userId: new Types.ObjectId(userId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  return category._id.toString();
};

export const createPaymentMethod = async (
  { userId, workspaceId }: Scope,
  overrides: { name?: string; type?: 'Credit Card' | 'Bank Transfer' | 'Cash'; billingDay?: number } = {}
) => {
  const type = overrides.type ?? 'Bank Transfer';
  const method = await PaymentMethod.create({
    name: overrides.name ?? `${type} ${next()}`,
    type,
    billingDay: type === 'Credit Card' ? (overrides.billingDay ?? 10) : null,
    userId: new Types.ObjectId(userId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  return method._id.toString();
};

interface TransactionSeed extends Scope {
  type: 'Income' | 'Expense';
  amountCents: number;
  date: string;
  accountId: string;
  categoryId?: string;
  paymentMethodId?: string;
  belongToPreviousMonth?: boolean;
}

export const seedTransaction = async (seed: TransactionSeed) => {
  const tx = await Transaction.create({
    name: 'Seeded',
    type: seed.type,
    amount: seed.amountCents,
    date: new Date(seed.date),
    account: new Types.ObjectId(seed.accountId),
    category: seed.categoryId ? new Types.ObjectId(seed.categoryId) : undefined,
    paymentMethod: seed.paymentMethodId ? new Types.ObjectId(seed.paymentMethodId) : undefined,
    belongToPreviousMonth: seed.belongToPreviousMonth ?? false,
    userId: new Types.ObjectId(seed.userId),
    workspaceId: new Types.ObjectId(seed.workspaceId),
  });

  return tx._id.toString();
};

export interface World extends TestUser {
  accountId: string;
  incomeCategoryId: string;
  expenseCategoryId: string;
  bankId: string;
}

export const createWorld = async (): Promise<World> => {
  const user = await createUser();
  const scope = { userId: user.id, workspaceId: user.workspaceId };

  return {
    ...user,
    accountId: await createAccount(scope, { isPrimary: true }),
    incomeCategoryId: await createCategory(scope, 'Income'),
    expenseCategoryId: await createCategory(scope, 'Expense'),
    bankId: await createPaymentMethod(scope),
  };
};
