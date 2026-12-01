import { useMemo } from 'react';

import { useYearBudgets } from '@/hooks/entities/useBudgets';

// Returns 1-based months, matching the form, while the API stores them 0-based.
export const useExistingBudgetMonths = (year: number, categoryId: string | undefined) => {
  const { budgets } = useYearBudgets(year);

  return useMemo(
    () =>
      new Set(budgets.filter(b => b.categoryId === categoryId).map(b => b.month + 1)),
    [budgets, categoryId]
  );
};
