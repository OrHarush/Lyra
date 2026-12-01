import AddIcon from '@mui/icons-material/Add';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { TOOLBAR_CONTROL_HEIGHT } from '@/pages/Transactions/TransactionsFilters/styles';

interface TransactionActionsProps {
  openCreateDialog?: () => void;
}

const TransactionActions = ({ openCreateDialog }: TransactionActionsProps) => {
  const { t } = useTranslation('transactions');

  return (
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      onClick={openCreateDialog}
      sx={{
        whiteSpace: 'nowrap',
        flexShrink: 0,
        height: TOOLBAR_CONTROL_HEIGHT,
        borderRadius: '12px',
        px: 2.5,
      }}
    >
      {t('actions.create')}
    </Button>
  );
};

export default TransactionActions;
