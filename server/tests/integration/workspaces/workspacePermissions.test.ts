import { describe, expect, it } from 'vitest';

import User from '../../../src/models/User';
import Workspace from '../../../src/models/Workspace';
import WorkspaceInvitation from '../../../src/models/WorkspaceInvitation';
import WorkspaceMember from '../../../src/models/WorkspaceMember';
import Transaction from '../../../src/models/Transaction';
import { asUser } from '../helpers/api';
import {
  createAccount,
  createCategory,
  createUser,
  seedTransaction,
  TestUser,
} from '../helpers/factories';

interface SharedSetup {
  owner: TestUser;
  member: TestUser;
  workspaceId: string;
}

const switchTo = (user: TestUser, workspaceId: string) =>
  User.findByIdAndUpdate(user.id, { activeWorkspaceId: workspaceId });

const createSharedWorkspace = async (owner: TestUser) => {
  const res = await asUser(owner.id).post('/api/workspaces', { name: 'Home' });

  return res.body.data._id as string;
};

const inviteAndAccept = async (owner: TestUser, member: TestUser, workspaceId: string) => {
  const invite = await asUser(owner.id).post(`/api/workspaces/${workspaceId}/invitations`, {
    invitedEmail: member.email,
  });

  return asUser(member.id).post(`/api/invitations/${invite.body.data.token}/accept`);
};

const setupShared = async (): Promise<SharedSetup> => {
  const owner = await createUser();
  const member = await createUser();
  const workspaceId = await createSharedWorkspace(owner);

  await inviteAndAccept(owner, member, workspaceId);
  await switchTo(owner, workspaceId);
  await switchTo(member, workspaceId);

  return { owner, member, workspaceId };
};

describe('creating and joining a shared workspace', () => {
  it('makes the creator the owner', async () => {
    const owner = await createUser();
    const res = await asUser(owner.id).post('/api/workspaces', { name: 'Home' });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ role: 'owner', type: 'shared', memberCount: 1 });
  });

  it('makes an invited user who accepts a member, not an owner', async () => {
    const { workspaceId, member } = await setupShared();
    const row = await WorkspaceMember.findOne({ workspaceId, userId: member.id }).lean();

    expect(row?.role).toBe('member');
  });

  it('caps the number of workspaces per user at five', async () => {
    const owner = await createUser();

    for (let i = 0; i < 4; i++) {
      await asUser(owner.id).post('/api/workspaces', { name: `W${i}` });
    }

    const res = await asUser(owner.id).post('/api/workspaces', { name: 'One too many' });

    expect(res.status).toBe(400);
  });

  it.each([
    ['empty name', { name: '' }],
    ['name over 40 characters', { name: 'x'.repeat(41) }],
    ['currency that is not three letters', { name: 'Home', currency: 'SHEKEL' }],
    ['colour that is not hex', { name: 'Home', color: 'red' }],
  ])('rejects %s with 400', async (_label, body) => {
    const owner = await createUser();
    const res = await asUser(owner.id).post('/api/workspaces', body);

    expect(res.status).toBe(400);
  });
});

describe('inviting', () => {
  it('rejects inviting yourself, an existing member, or an already invited address', async () => {
    const { owner, member, workspaceId } = await setupShared();
    const invite = (email: string) =>
      asUser(owner.id).post(`/api/workspaces/${workspaceId}/invitations`, { invitedEmail: email });

    expect((await invite(owner.email)).status).toBe(400);
    expect((await invite(member.email)).status).toBe(400);
  });

  it('rejects a second pending invitation to the same address', async () => {
    const owner = await createUser();
    const workspaceId = await createSharedWorkspace(owner);
    const invite = () =>
      asUser(owner.id).post(`/api/workspaces/${workspaceId}/invitations`, {
        invitedEmail: 'someone@example.com',
      });

    expect((await invite()).status).toBe(201);
    expect((await invite()).status).toBe(400);
  });

  it('stops at two members, counting pending invitations', async () => {
    const owner = await createUser();
    const workspaceId = await createSharedWorkspace(owner);
    const invite = (email: string) =>
      asUser(owner.id).post(`/api/workspaces/${workspaceId}/invitations`, { invitedEmail: email });

    expect((await invite('first@example.com')).status).toBe(201);
    expect((await invite('second@example.com')).status).toBe(400);
  });

  it('rejects a malformed email with 400', async () => {
    const owner = await createUser();
    const workspaceId = await createSharedWorkspace(owner);
    const res = await asUser(owner.id).post(`/api/workspaces/${workspaceId}/invitations`, {
      invitedEmail: 'not-an-email',
    });

    expect(res.status).toBe(400);
  });

  it('rejects an invitation from someone who is not in the workspace with 403', async () => {
    const owner = await createUser();
    const outsider = await createUser();
    const workspaceId = await createSharedWorkspace(owner);
    const res = await asUser(outsider.id).post(`/api/workspaces/${workspaceId}/invitations`, {
      invitedEmail: 'friend@example.com',
    });

    expect(res.status).toBe(403);
  });

  it('only lets the invited address accept', async () => {
    const owner = await createUser();
    const wrongUser = await createUser();
    const workspaceId = await createSharedWorkspace(owner);
    const invite = await asUser(owner.id).post(`/api/workspaces/${workspaceId}/invitations`, {
      invitedEmail: 'right@example.com',
    });
    const res = await asUser(wrongUser.id).post(`/api/invitations/${invite.body.data.token}/accept`);

    expect(res.status).toBe(403);
  });

  it('rejects an expired invitation with 400', async () => {
    const owner = await createUser();
    const guest = await createUser();
    const workspaceId = await createSharedWorkspace(owner);
    const invite = await asUser(owner.id).post(`/api/workspaces/${workspaceId}/invitations`, {
      invitedEmail: guest.email,
    });

    await WorkspaceInvitation.updateOne(
      { token: invite.body.data.token },
      { expiresAt: new Date(Date.now() - 1000) }
    );

    const res = await asUser(guest.id).post(`/api/invitations/${invite.body.data.token}/accept`);

    expect(res.status).toBe(400);
  });

  it('cannot be accepted twice', async () => {
    const owner = await createUser();
    const guest = await createUser();
    const workspaceId = await createSharedWorkspace(owner);
    const invite = await asUser(owner.id).post(`/api/workspaces/${workspaceId}/invitations`, {
      invitedEmail: guest.email,
    });
    const url = `/api/invitations/${invite.body.data.token}/accept`;

    expect((await asUser(guest.id).post(url)).status).toBe(200);
    expect((await asUser(guest.id).post(url)).status).toBe(400);
  });

  it('can be revoked, after which accepting fails', async () => {
    const owner = await createUser();
    const guest = await createUser();
    const workspaceId = await createSharedWorkspace(owner);
    const invite = await asUser(owner.id).post(`/api/workspaces/${workspaceId}/invitations`, {
      invitedEmail: guest.email,
    });

    const revoked = await asUser(owner.id).delete(
      `/api/workspaces/${workspaceId}/invitations/${invite.body.data._id}`
    );
    const accepted = await asUser(guest.id).post(`/api/invitations/${invite.body.data.token}/accept`);

    expect(revoked.status).toBe(200);
    expect(accepted.status).toBe(400);
  });

  // Current policy, pinned so a change is deliberate: any member may invite, not only the owner.
  it('lets a member invite, as long as a seat is free', async () => {
    const owner = await createUser();
    const workspaceId = await createSharedWorkspace(owner);
    const stranger = await createUser();

    await WorkspaceMember.create({ workspaceId, userId: stranger.id, role: 'member' });
    await WorkspaceMember.deleteOne({ workspaceId, userId: owner.id });

    const res = await asUser(stranger.id).post(`/api/workspaces/${workspaceId}/invitations`, {
      invitedEmail: 'third@example.com',
    });

    expect(res.status).toBe(201);
  });
});

describe('working inside a shared workspace', () => {
  const addExpense = async (user: TestUser, workspaceId: string) => {
    const scope = { userId: user.id, workspaceId };
    const accountId = await createAccount(scope);
    const categoryId = await createCategory(scope, 'Expense');

    return asUser(user.id).post('/api/transactions', {
      type: 'Expense',
      name: 'Groceries',
      amount: 50,
      date: '2026-11-03',
      accountId,
      categoryId,
    });
  };

  it('lets the member create, edit and delete rows the owner can see', async () => {
    const { owner, member, workspaceId } = await setupShared();
    const created = await addExpense(member, workspaceId);
    const id = created.body.data.transaction._id;

    expect(created.status).toBe(201);
    expect((await asUser(owner.id).get(`/api/transactions/${id}`)).status).toBe(200);
    expect((await asUser(member.id).put(`/api/transactions/${id}`, { amount: 60 })).status).toBe(200);
    expect((await asUser(owner.id).delete(`/api/transactions/${id}`)).status).toBe(200);
  });

  it('keeps personal data private from the other member', async () => {
    const { owner, member } = await setupShared();
    const scope = { userId: owner.id, workspaceId: owner.workspaceId };
    const id = await seedTransaction({
      ...scope,
      accountId: await createAccount(scope),
      categoryId: await createCategory(scope, 'Expense'),
      type: 'Expense',
      amountCents: 5000,
      date: '2026-11-03',
    });

    expect((await asUser(member.id).get(`/api/transactions/${id}`)).status).toBe(404);
  });

  it('lets any member rename the workspace but not an outsider', async () => {
    const { member, workspaceId } = await setupShared();
    const outsider = await createUser();

    expect(
      (await asUser(member.id).patch(`/api/workspaces/${workspaceId}`, { name: 'Ours' })).status
    ).toBe(200);
    expect(
      (await asUser(outsider.id).patch(`/api/workspaces/${workspaceId}`, { name: 'Mine' })).status
    ).toBe(403);
  });

  it('refuses an empty workspace update with 400', async () => {
    const { owner, workspaceId } = await setupShared();

    expect((await asUser(owner.id).patch(`/api/workspaces/${workspaceId}`, {})).status).toBe(400);
  });

  it('refuses a workspace export to an outsider', async () => {
    const { workspaceId } = await setupShared();
    const outsider = await createUser();
    const res = await asUser(outsider.id).get(`/api/workspaces/${workspaceId}/export`);

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });
});

describe('removing a member', () => {
  it('lets only the owner remove someone', async () => {
    const { owner, member, workspaceId } = await setupShared();

    expect(
      (await asUser(member.id).delete(`/api/workspaces/${workspaceId}/members/${owner.id}`)).status
    ).toBe(403);
    expect(
      (await asUser(owner.id).delete(`/api/workspaces/${workspaceId}/members/${member.id}`)).status
    ).toBe(200);
  });

  it('does not let the owner remove themselves, or someone who is not a member', async () => {
    const { owner, workspaceId } = await setupShared();
    const outsider = await createUser();

    expect(
      (await asUser(owner.id).delete(`/api/workspaces/${workspaceId}/members/${owner.id}`)).status
    ).toBe(400);
    expect(
      (await asUser(owner.id).delete(`/api/workspaces/${workspaceId}/members/${outsider.id}`)).status
    ).toBe(404);
  });

  it('does not let anyone be removed from a personal workspace', async () => {
    const owner = await createUser();
    const other = await createUser();
    const res = await asUser(owner.id).delete(
      `/api/workspaces/${owner.workspaceId}/members/${other.id}`
    );

    expect(res.status).toBe(400);
  });

  it('sends the removed member back to their personal data and out of the shared data', async () => {
    const { owner, member, workspaceId } = await setupShared();
    const scope = { userId: owner.id, workspaceId };
    const sharedAccount = await createAccount(scope);
    const sharedCategory = await createCategory(scope, 'Expense');
    const shared = await asUser(owner.id).post('/api/transactions', {
      type: 'Expense',
      name: 'Shared rent',
      amount: 900,
      date: '2026-11-01',
      accountId: sharedAccount,
      categoryId: sharedCategory,
    });
    const id = shared.body.data.transaction._id;

    expect((await asUser(member.id).get(`/api/transactions/${id}`)).status).toBe(200);

    await asUser(owner.id).delete(`/api/workspaces/${workspaceId}/members/${member.id}`);

    expect((await asUser(member.id).get(`/api/transactions/${id}`)).status).toBe(404);
    expect((await asUser(member.id).delete(`/api/transactions/${id}`)).status).toBe(404);
    expect(await Transaction.countDocuments({ _id: id })).toBe(1);
  });

  it('does not leak the workspace through a stale active workspace id', async () => {
    const { owner, member, workspaceId } = await setupShared();

    await asUser(owner.id).delete(`/api/workspaces/${workspaceId}/members/${member.id}`);
    await switchTo(member, workspaceId);

    const accounts = await asUser(member.id).get('/api/accounts');
    const stored = await User.findById(member.id).lean();

    expect(accounts.status).toBe(200);
    expect(stored?.activeWorkspaceId?.toString()).toBe(member.workspaceId);
  });

  it('refuses to switch the active workspace to one the user is not in', async () => {
    const { workspaceId } = await setupShared();
    const outsider = await createUser();
    const res = await asUser(outsider.id).patch('/api/users/me/active-workspace', {
      workspaceId,
    });

    const stored = await User.findById(outsider.id).lean();

    expect(res.status).toBe(403);
    expect(stored?.activeWorkspaceId?.toString()).toBe(outsider.workspaceId);
  });
});

describe('leaving a workspace', () => {
  it('hands ownership to the remaining member when the owner leaves', async () => {
    const { owner, member, workspaceId } = await setupShared();
    const res = await asUser(owner.id).post(`/api/workspaces/${workspaceId}/leave`);
    const row = await WorkspaceMember.findOne({ workspaceId, userId: member.id }).lean();

    expect(res.body.data).toEqual({ deleted: false });
    expect(row?.role).toBe('owner');
  });

  it('deletes the workspace and its data when the last member leaves', async () => {
    const owner = await createUser();
    const workspaceId = await createSharedWorkspace(owner);

    await switchTo(owner, workspaceId);
    await asUser(owner.id).post('/api/accounts', { name: 'Joint', balance: 10 });

    const res = await asUser(owner.id).post(`/api/workspaces/${workspaceId}/leave`);

    expect(res.body.data).toEqual({ deleted: true });
    expect(await Workspace.countDocuments({ _id: workspaceId })).toBe(0);
    expect(await WorkspaceMember.countDocuments({ workspaceId })).toBe(0);
  });

  it('refuses to leave a personal workspace, and refuses a non-member leaving', async () => {
    const owner = await createUser();
    const outsider = await createUser();
    const workspaceId = await createSharedWorkspace(owner);

    expect(
      (await asUser(owner.id).post(`/api/workspaces/${owner.workspaceId}/leave`)).status
    ).toBe(400);
    expect((await asUser(outsider.id).post(`/api/workspaces/${workspaceId}/leave`)).status).toBe(403);
  });
});
