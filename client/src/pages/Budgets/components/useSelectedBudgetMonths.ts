import { BudgetFormValues, resolveBudgetMonths } from '@lyra/shared';
import { Control, useWatch } from 'react-hook-form';

// currentMonth is 1-based, matching the API.
export const useSelectedBudgetMonths = (control: Control<BudgetFormValues>, currentMonth: number) => {
  const monthsMode = useWatch({ control, name: 'monthsMode' });
  const customMonths = useWatch({ control, name: 'customMonths' });

  return resolveBudgetMonths(monthsMode ?? 'currentMonth', currentMonth, customMonths);
};
