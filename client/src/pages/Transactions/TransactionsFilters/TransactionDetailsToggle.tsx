import ViewAgendaOutlinedIcon from '@mui/icons-material/ViewAgendaOutlined';
import { IconButton } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import { getDetailsToggleStyle } from '@/pages/Transactions/TransactionsFilters/styles';
import { useTransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';

const TransactionDetailsToggle = () => {
  const { t } = useTranslation('transactions');
  const { isDetailsShown, toggleDetails } = useTransactionPageData();
  const { canShowDetails } = useTransactionListColumns();

  if (!canShowDetails) {
    return null;
  }

  return (
    <IconButton
      onClick={toggleDetails}
      aria-pressed={isDetailsShown}
      aria-label={t('filters.details')}
      sx={getDetailsToggleStyle(isDetailsShown)}
    >
      <ViewAgendaOutlinedIcon fontSize="small" />
    </IconButton>
  );
};

export default TransactionDetailsToggle;
