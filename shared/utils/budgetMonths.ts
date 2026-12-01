import { BudgetMonthsMode } from '../schemas/budget';

const DECEMBER = 12;

// Months are 1-based (1 = January) to match the API.
export const resolveBudgetMonths = (
  mode: BudgetMonthsMode,
  currentMonth: number,
  customMonths: number[] = []
): number[] => {
  if (mode === 'currentMonth') {
    return [currentMonth];
  }

  if (mode === 'restOfYear') {
    return Array.from({ length: DECEMBER - currentMonth + 1 }, (_, offset) => currentMonth + offset);
  }

  return [...new Set(customMonths)].sort((a, b) => a - b);
};
