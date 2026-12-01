import Row from '@/components/shared/layout/containers/Row';
import TransactionFiltersButton from '@/pages/Transactions/TransactionsFilters/TransactionFiltersButton';
import TransactionSearchInput from '@/pages/Transactions/TransactionsFilters/TransactionSearchInput';

const MobileTransactionsFilters = () => (
  <Row alignItems="center" spacing={1} width="100%">
    <TransactionSearchInput />
    <TransactionFiltersButton isIconOnly />
  </Row>
);

export default MobileTransactionsFilters;
