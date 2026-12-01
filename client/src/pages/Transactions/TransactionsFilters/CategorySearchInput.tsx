import SearchIcon from '@mui/icons-material/Search';
import { InputAdornment } from '@mui/material';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import TextInput from '@/components/shared/inputs/TextInput';
import Column from '@/components/shared/layout/containers/Column';
import { TransactionPageFormValues } from '@/types/Transaction';

const CategorySearchInput = () => {
  const { t } = useTranslation('transactions');
  const { control } = useFormContext<TransactionPageFormValues>();
  const query = useWatch({ control, name: 'categoryQuery' }) ?? '';

  return (
    <Column sx={{ px: 1.5, pb: 1 }}>
      <TextInput
        name="categoryQuery"
        variant="outlined"
        size="small"
        value={query}
        placeholder={t('filters.searchCategories')}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
    </Column>
  );
};

export default CategorySearchInput;
