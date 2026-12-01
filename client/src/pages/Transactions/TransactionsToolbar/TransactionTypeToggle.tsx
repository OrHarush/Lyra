import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import { TOOLBAR_CONTROL_HEIGHT } from '@/pages/Transactions/TransactionsFilters/styles';
import { TransactionTypeFilter } from '@/types/Transaction';

const TYPE_OPTIONS: { value: TransactionTypeFilter; labelKey: string }[] = [
  { value: 'All', labelKey: 'typeToggle.all' },
  { value: 'Expense', labelKey: 'typeToggle.expenses' },
  { value: 'Income', labelKey: 'typeToggle.income' },
];

const TransactionTypeToggle = () => {
  const { t } = useTranslation('transactions');
  const { selectedType, setSelectedType } = useTransactionPageData();

  const changeType = (_: MouseEvent<HTMLElement>, next: TransactionTypeFilter | null) => {
    if (next) {
      setSelectedType(next);
    }
  };

  return (
    <ToggleButtonGroup
      exclusive
      value={selectedType}
      onChange={changeType}
      aria-label={t('typeToggle.label')}
      sx={{
        height: TOOLBAR_CONTROL_HEIGHT,
        '& .MuiToggleButton-root': { px: 2.5, borderColor: 'divider' },
        '& .MuiToggleButtonGroup-firstButton': {
          borderStartStartRadius: 12,
          borderEndStartRadius: 12,
        },
        '& .MuiToggleButtonGroup-lastButton': { borderStartEndRadius: 12, borderEndEndRadius: 12 },
      }}
    >
      {TYPE_OPTIONS.map(({ value, labelKey }) => (
        <ToggleButton
          key={value}
          value={value}
          sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
        >
          {t(labelKey)}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};

export default TransactionTypeToggle;
