import { Types } from 'mongoose';

import { ApiError } from '../errors/ApiError';
import * as accountRepository from '../repositories/accountRepository';
import * as categoryRepository from '../repositories/categoryRepository';
import * as paymentMethodRepository from '../repositories/paymentMethodRepository';

type MaybeId = string | null | undefined;

export interface WorkspaceRefs {
  categoryIds?: MaybeId[];
  accountIds?: MaybeId[];
  paymentMethodIds?: MaybeId[];
}

type FindInWorkspace = (id: string, workspaceId: string) => Promise<unknown>;

// Responses populate referenced documents, so an unchecked foreign ID would expose another
// workspace's account, category or payment method to the caller.
export const assertRefsBelongToWorkspace = async (workspaceId: string, refs: WorkspaceRefs) => {
  await Promise.all([
    assertAllInWorkspace(refs.categoryIds, workspaceId, categoryRepository.findById, 'category'),
    assertAllInWorkspace(refs.accountIds, workspaceId, accountRepository.findById, 'account'),
    assertAllInWorkspace(
      refs.paymentMethodIds,
      workspaceId,
      paymentMethodRepository.findById,
      'payment method'
    ),
  ]);
};

const assertAllInWorkspace = async (
  ids: MaybeId[] | undefined,
  workspaceId: string,
  findInWorkspace: FindInWorkspace,
  label: string
) => {
  const uniqueIds = [...new Set((ids ?? []).filter((id): id is string => Boolean(id)))];
  const results = await Promise.all(
    uniqueIds.map(id => isInWorkspace(id, workspaceId, findInWorkspace))
  );

  if (results.includes(false)) {
    throw ApiError.badRequest(`Invalid ${label} for this workspace`);
  }
};

const isInWorkspace = async (id: string, workspaceId: string, findInWorkspace: FindInWorkspace) =>
  Types.ObjectId.isValid(id) && (await findInWorkspace(id, workspaceId)) !== null;
