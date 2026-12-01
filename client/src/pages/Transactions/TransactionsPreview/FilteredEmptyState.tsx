import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import { Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import EntityPlaceholderContainer from '@/components/entities/EntityPlaceholderContainer';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';

const FilteredEmptyState = () => {
  const { t } = useTranslation('transactions');
  const { clearAllFilters } = useTransactionPageData();

  return (
    <EntityPlaceholderContainer>
      <FilterAltOffIcon sx={{ fontSize: 48, opacity: 0.6 }} />
      <Typography variant="h6">{t('filteredEmpty.title')}</Typography>
      <Typography variant="body2">{t('filteredEmpty.subtitle')}</Typography>
      <Button variant="outlined" onClick={clearAllFilters} sx={{ mt: 1, minHeight: 44 }}>
        {t('filters.reset')}
      </Button>
    </EntityPlaceholderContainer>
  );
};

export default FilteredEmptyState;
