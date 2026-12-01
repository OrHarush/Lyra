import { Typography } from '@mui/material';

import Row from '@/components/shared/layout/containers/Row';
import { getSecondaryLineStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import TransferRoute from '@/pages/Transactions/TransactionsPreview/TransferRoute';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { useTransactionRow } from '@/pages/Transactions/useTransactionRow';

interface TransactionSecondaryLineProps {
  row: ReturnType<typeof useTransactionRow>;
  columns: TransactionListColumns;
}

const TransactionSecondaryLine = ({ row, columns }: TransactionSecondaryLineProps) => {
  const categoryAndAccount = [row.categoryName, columns.hasMultipleAccounts && row.accountName]
    .filter(Boolean)
    .join(' · ');
  const showPaymentMethod = columns.hasMultiplePaymentMethods && !!row.paymentMethodName;

  return (
    <Row sx={getSecondaryLineStyle()}>
      {row.isTransfer ? (
        <TransferRoute from={row.fromAccountName} to={row.toAccountName} />
      ) : (
        <Typography variant="caption" color="text.secondary" noWrap>
          {categoryAndAccount}
        </Typography>
      )}
      {showPaymentMethod && (
        <Typography variant="caption" color="text.secondary" noWrap>
          · {row.paymentMethodName}
        </Typography>
      )}
    </Row>
  );
};

export default TransactionSecondaryLine;
