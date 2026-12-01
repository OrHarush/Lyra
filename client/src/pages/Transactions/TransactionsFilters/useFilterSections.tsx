import { ReactNode } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { MultiSelectChipItem } from '@/components/shared/inputs/MultiSelectChip/MultiSelectChipList';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import CategorySearchInput from '@/pages/Transactions/TransactionsFilters/CategorySearchInput';
import { useAccountFilterItems } from '@/pages/Transactions/TransactionsFilters/useAccountFilterItems';
import { useCategoryFilterItems } from '@/pages/Transactions/TransactionsFilters/useCategoryFilterItems';
import { usePaymentMethodFilterItems } from '@/pages/Transactions/TransactionsFilters/usePaymentMethodFilterItems';
import { useTransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { TransactionPageFormValues } from '@/types/Transaction';

export interface FilterSection {
  key: 'category' | 'account' | 'paymentMethod';
  title: string;
  items: MultiSelectChipItem[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  searchField?: ReactNode;
}

export const useFilterSections = (): FilterSection[] => {
  const { t } = useTranslation('transactions');
  const { control } = useFormContext<TransactionPageFormValues>();
  const categoryQuery = useWatch({ control, name: 'categoryQuery' }) ?? '';
  const categoryItems = useCategoryFilterItems(categoryQuery);
  const accountItems = useAccountFilterItems();
  const paymentMethodItems = usePaymentMethodFilterItems();
  const { hasMultipleAccounts, hasMultiplePaymentMethods } = useTransactionListColumns();
  const {
    selectedCategoryIds,
    setSelectedCategoryIds,
    selectedAccountIds,
    setSelectedAccountIds,
    selectedPaymentMethodIds,
    setSelectedPaymentMethodIds,
  } = useTransactionPageData();

  const categorySection: FilterSection = {
    key: 'category',
    title: t('filters.allCategories'),
    items: categoryItems,
    selectedIds: selectedCategoryIds,
    onChange: setSelectedCategoryIds,
    searchField: <CategorySearchInput />,
  };

  const accountSection: FilterSection = {
    key: 'account',
    title: t('filters.allAccounts'),
    items: accountItems,
    selectedIds: selectedAccountIds,
    onChange: setSelectedAccountIds,
  };

  const paymentMethodSection: FilterSection = {
    key: 'paymentMethod',
    title: t('fields.paymentMethod'),
    items: paymentMethodItems,
    selectedIds: selectedPaymentMethodIds,
    onChange: setSelectedPaymentMethodIds,
  };

  return [
    categorySection,
    ...(hasMultipleAccounts ? [accountSection] : []),
    ...(hasMultiplePaymentMethods ? [paymentMethodSection] : []),
  ];
};
