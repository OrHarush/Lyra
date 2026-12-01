import { useAccounts } from '@/hooks/entities/useAccounts';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';

export interface TransactionListColumns {
  hasMultipleAccounts: boolean;
  hasMultiplePaymentMethods: boolean;
}

export const useTransactionListColumns = (): TransactionListColumns => {
  const { accounts } = useAccounts();
  const { paymentMethods } = usePaymentMethods();

  return {
    hasMultipleAccounts: accounts.length > 1,
    hasMultiplePaymentMethods: paymentMethods.length > 1,
  };
};
