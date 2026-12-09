import { Divider, Paper } from '@mui/material';

import MobileTransactionsTotal from '@/pages/Transactions/components/MobileTransactionsTotal';
import { TransactionTotalsDto } from '@/types/Transaction';

interface MobileTransactionsTotalsProps {
  totals?: TransactionTotalsDto;
}

const MobileTransactionsTotals = ({ totals }: MobileTransactionsTotalsProps) => (
  <Paper
    elevation={0}
    sx={{ display: 'flex', flexShrink: 0, py: 0.75, borderRadius: '12px' }}
  >
    <MobileTransactionsTotal
      labelKey="typeToggle.income"
      value={totals?.income ?? 0}
      color="success"
    />
    <Divider orientation="vertical" flexItem />
    <MobileTransactionsTotal
      labelKey="typeToggle.expenses"
      value={totals?.expenses ?? 0}
      color="error"
    />
  </Paper>
);

export default MobileTransactionsTotals;
