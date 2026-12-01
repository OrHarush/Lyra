import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface MobileTransactionsTotalProps {
  labelKey: 'typeToggle.income' | 'typeToggle.expenses';
  value: number;
  color: 'success' | 'error';
}

const MobileTransactionsTotal = ({ labelKey, value, color }: MobileTransactionsTotalProps) => {
  const { t } = useTranslation('transactions');
  const ArrowIcon = color === 'success' ? ArrowUpwardIcon : ArrowDownwardIcon;

  return (
    <Column flex={1} minWidth={0} sx={{ px: 2 }}>
      <Typography variant="caption" color="text.secondary" noWrap>
        {t(labelKey)}
      </Typography>
      <Row alignItems="center" spacing={0.5}>
        <CurrencyText value={value} color={`${color}.main`} variant="h6" fontWeight={700} />
        <ArrowIcon fontSize="small" color={color} />
      </Row>
    </Column>
  );
};

export default MobileTransactionsTotal;
