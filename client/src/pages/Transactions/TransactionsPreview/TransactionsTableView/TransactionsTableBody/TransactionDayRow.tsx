import { TableCell, TableRow } from '@mui/material';

import DayHeaderContent from '@/pages/Transactions/TransactionsPreview/DayHeaderContent';
import { getDayCellStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';
import { TransactionDayGroup } from '@/utils/entities/transactionDays';

interface TransactionDayRowProps {
  group: TransactionDayGroup;
  columnCount: number;
}

const TransactionDayRow = ({ group, columnCount }: TransactionDayRowProps) => (
  <TableRow>
    <TableCell colSpan={columnCount} sx={getDayCellStyle()}>
      <DayHeaderContent group={group} />
    </TableCell>
  </TableRow>
);

export default TransactionDayRow;
