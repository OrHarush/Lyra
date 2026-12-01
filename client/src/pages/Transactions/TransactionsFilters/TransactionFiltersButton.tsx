import TuneIcon from '@mui/icons-material/Tune';
import { Badge, Button } from '@mui/material';
import { MouseEvent, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import { getFiltersButtonStyle } from '@/pages/Transactions/TransactionsFilters/styles';
import TransactionFiltersPopover from '@/pages/Transactions/TransactionsFilters/TransactionFiltersPopover';
import { TransactionPageFormValues } from '@/types/Transaction';

interface TransactionFiltersButtonProps {
  isIconOnly?: boolean;
}

const TransactionFiltersButton = ({ isIconOnly = false }: TransactionFiltersButtonProps) => {
  const { t } = useTranslation('transactions');
  const { activeFilterCount } = useTransactionPageData();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const { setValue } = useFormContext<TransactionPageFormValues>();

  const openFilters = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const closeFilters = () => {
    setValue('categoryQuery', '');
    setAnchorEl(null);
  };

  const icon = (
    <Badge badgeContent={activeFilterCount} color="primary">
      <TuneIcon fontSize="small" />
    </Badge>
  );

  return (
    <>
      <Button
        variant="outlined"
        color="inherit"
        onClick={openFilters}
        aria-label={t('filters.button')}
        startIcon={isIconOnly ? undefined : icon}
        sx={getFiltersButtonStyle(isIconOnly)}
      >
        {isIconOnly ? icon : t('filters.button')}
      </Button>
      <TransactionFiltersPopover anchorEl={anchorEl} closePopover={closeFilters} />
    </>
  );
};

export default TransactionFiltersButton;
