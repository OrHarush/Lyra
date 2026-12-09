import { beforeEach, describe, expect, it, vi } from 'vitest';

import DeletionFeedback from '../../../src/models/DeletionFeedback';
import Transaction from '../../../src/models/Transaction';
import User from '../../../src/models/User';
import { sendDeletionAlert } from '../../../src/services/emailService';
import { asUser } from '../helpers/api';
import { createUser, createWorld, seedTransaction } from '../helpers/factories';

vi.mock('../../../src/services/emailService', () => ({
  sendDeletionAlert: vi.fn(async () => ({ delivered: true })),
  sendWorkspaceInvitation: vi.fn(async () => ({ delivered: true })),
  sendWorkspaceRemovalNotification: vi.fn(async () => undefined),
}));

const seedExpense = (world: Awaited<ReturnType<typeof createWorld>>) =>
  seedTransaction({
    userId: world.id,
    workspaceId: world.workspaceId,
    type: 'Expense',
    amountCents: 1000,
    date: '2026-11-03',
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
  });

describe('account deletion', () => {
  beforeEach(() => {
    vi.mocked(sendDeletionAlert).mockClear();
  });

  it('deletes the user and their data, and stores the follow-up feedback', async () => {
    const world = await createWorld();
    await seedExpense(world);

    const res = await asUser(world.id).delete(`/api/users/${world.id}`, {
      feedback: {
        reason: 'too_complex',
        subReasons: ['budgets', 'initial_setup'],
        comment: 'Budgets confused me',
        wantsReply: true,
        locale: 'he',
      },
    });

    expect(res.status).toBe(200);
    expect(await User.findById(world.id)).toBeNull();
    expect(await Transaction.countDocuments({ userId: world.id })).toBe(0);

    const stored = await DeletionFeedback.findOne({ comment: 'Budgets confused me' }).lean();
    expect(stored).toMatchObject({
      reason: 'too_complex',
      subReasons: ['budgets', 'initial_setup'],
      wantsReply: true,
      locale: 'he',
      transactionCount: 1,
    });
  });

  it('emails the owner the sub-reasons and whether the user wants a reply', async () => {
    const world = await createWorld();

    await asUser(world.id).delete(`/api/users/${world.id}`, {
      feedback: { reason: 'missing_feature', subReasons: ['reports'], wantsReply: true, locale: 'en' },
    });

    expect(sendDeletionAlert).toHaveBeenCalledWith(
      expect.objectContaining({
        userEmail: world.email,
        reason: 'missing_feature',
        subReasons: ['reports'],
        wantsReply: true,
      })
    );
  });

  it('still deletes when the user skipped the follow-up and sent only a reason', async () => {
    const world = await createWorld();

    const res = await asUser(world.id).delete(`/api/users/${world.id}`, {
      feedback: { reason: 'just_testing', locale: 'en' },
    });

    expect(res.status).toBe(200);
    expect(await User.findById(world.id)).toBeNull();
    expect(await DeletionFeedback.findOne({ reason: 'just_testing', subReasons: [] })).not.toBeNull();
  });

  it('still deletes when no feedback is sent at all', async () => {
    const world = await createWorld();

    const res = await asUser(world.id).delete(`/api/users/${world.id}`, {});

    expect(res.status).toBe(200);
    expect(await User.findById(world.id)).toBeNull();
  });

  it('rejects malformed feedback and keeps the account', async () => {
    const world = await createWorld();

    const res = await asUser(world.id).delete(`/api/users/${world.id}`, {
      feedback: { reason: 'too_complex', subReasons: ['NOT VALID!'], locale: 'en' },
    });

    expect(res.status).toBe(400);
    expect(await User.findById(world.id)).not.toBeNull();
  });

  it("does not let a user delete someone else's account", async () => {
    const world = await createWorld();
    const stranger = await createUser();

    const res = await asUser(stranger.id).delete(`/api/users/${world.id}`, {
      feedback: { reason: 'other', locale: 'en' },
    });

    expect(res.status).toBe(403);
    expect(await User.findById(world.id)).not.toBeNull();
  });
});
