import { useAuth } from '@/providers/AuthProvider';
import { formatCurrency } from '@/utils/currency';

const LEFT_TO_RIGHT_ISOLATE = '⁦';
const POP_DIRECTIONAL_ISOLATE = '⁩';

// Isolated so the amount keeps its digit/symbol order when embedded in an RTL sentence.
export const useCurrencyFormatter = () => {
  const { user } = useAuth();
  const currency = user?.displayCurrency ?? 'ILS';

  return (value: number) =>
    `${LEFT_TO_RIGHT_ISOLATE}${formatCurrency(value, currency)}${POP_DIRECTIONAL_ISOLATE}`;
};
