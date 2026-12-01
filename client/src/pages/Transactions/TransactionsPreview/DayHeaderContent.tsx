import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Row from '@/components/shared/layout/containers/Row';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import { formatDayLabel, TransactionDayGroup } from '@/utils/entities/transactionDays';

interface DayHeaderContentProps {
  group: TransactionDayGroup;
}

const DayHeaderContent = ({ group }: DayHeaderContentProps) => {
  const { t, i18n } = useTranslation('transactions');
  const dayLabel = formatDayLabel(group.dayKey, i18n.language);
  const label = group.isContinued ? `${dayLabel} · ${t('day.continued')}` : dayLabel;

  return (
    <Row alignItems="center" justifyContent="space-between" sx={{ gap: 2 }}>
      <Typography variant="caption" color="text.secondary" fontWeight={700} noWrap>
        {label}
      </Typography>
      {group.expenseTotal > 0 && (
        <CurrencyText
          variant="caption"
          color="text.secondary"
          fontWeight={700}
          value={group.expenseTotal}
        />
      )}
    </Row>
  );
};

export default DayHeaderContent;
