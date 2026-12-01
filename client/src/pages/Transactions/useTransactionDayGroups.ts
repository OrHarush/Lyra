import { useMemo } from 'react';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useTransactions } from '@/hooks/entities/useTransactions';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import { ExpandedTransactionDto } from '@/types/Transaction';
import { groupTransactionsByDay, summarizeDays } from '@/utils/entities/transactionDays';

// Unpaged on purpose: a daily subtotal computed from one page would be partial.
const useFilteredMonthTransactions = () => {
  const {
    selectedMonth,
    selectedCategoryIds,
    selectedAccountIds,
    selectedPaymentMethodIds,
    selectedType,
    search,
  } = useTransactionPageData();

  return useTransactions(
    selectedMonth.year(),
    selectedMonth.month(),
    search,
    selectedCategoryIds,
    selectedAccountIds,
    selectedPaymentMethodIds,
    1,
    undefined,
    selectedType
  ).transactions;
};

export const useTransactionDayGroups = (transactions: ExpandedTransactionDto[]) => {
  const isSmallScreen = useIsSmallScreen();
  const { page } = useTransactionPageData();
  const monthTransactions = useFilteredMonthTransactions();
  const summaries = useMemo(() => summarizeDays(monthTransactions), [monthTransactions]);
  const isLaterPage = !isSmallScreen && page > 1;

  return useMemo(
    () => groupTransactionsByDay(transactions, { summaries, isLaterPage }),
    [transactions, summaries, isLaterPage]
  );
};
