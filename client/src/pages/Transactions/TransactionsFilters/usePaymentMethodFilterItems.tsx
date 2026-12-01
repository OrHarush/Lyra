import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { buildGroupedItems } from '@/components/shared/inputs/MultiSelectChip/buildGroupedItems';
import { MultiSelectChipItem } from '@/components/shared/inputs/MultiSelectChip/MultiSelectChipList';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import { getPaymentMethodDisplayName, PAYMENT_TYPE_GROUPS } from '@/utils/entities/paymentMethod';

export const usePaymentMethodFilterItems = (): MultiSelectChipItem[] => {
  const { t } = useTranslation('paymentMethods');
  const { paymentMethods } = usePaymentMethods();

  return buildGroupedItems(
    PAYMENT_TYPE_GROUPS.map(group => ({
      label: t(group.labelKey.replace('paymentMethods:', '')),
      items: paymentMethods
        .filter(paymentMethod => group.types.includes(paymentMethod.type))
        .map(paymentMethod => ({
          id: paymentMethod._id,
          renderRow: () => (
            <Typography variant="body2" noWrap>
              {getPaymentMethodDisplayName(paymentMethod, t)}
            </Typography>
          ),
        })),
    }))
  );
};
