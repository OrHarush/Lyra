import { ElementType } from 'react';

import Column from '@/components/shared/layout/containers/Column';

interface TransactionCategoryIconProps {
  Icon: ElementType;
  color?: string;
}

const TransactionCategoryIcon = ({ Icon, color }: TransactionCategoryIconProps) => (
  <Column
    alignItems="center"
    justifyContent="center"
    sx={{ width: 40, height: 40, borderRadius: '10px', bgcolor: 'action.selected', flexShrink: 0 }}
  >
    <Icon sx={{ color, fontSize: 22 }} />
  </Column>
);

export default TransactionCategoryIcon;
