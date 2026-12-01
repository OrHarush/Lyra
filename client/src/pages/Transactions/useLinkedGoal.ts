import { useGoals } from '@/hooks/entities/useGoals';
import { ExpandedTransactionDto } from '@/types/Transaction';

export const useLinkedGoal = (transaction: ExpandedTransactionDto) => {
  const { goals } = useGoals();

  if (transaction.category?.type !== 'Savings') {
    return undefined;
  }

  return goals.find(goal => goal.categoryId === transaction.category?._id);
};
