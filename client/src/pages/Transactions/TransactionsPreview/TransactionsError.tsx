import { useTranslation } from 'react-i18next';

import EntityError from '@/components/entities/EntityError';

interface TransactionsErrorProps {
  refetch: () => void;
}

const TransactionsError = ({ refetch }: TransactionsErrorProps) => {
  const { t } = useTranslation('transactions');

  return (
    <EntityError
      entityName="transactions"
      refetch={refetch}
      message={t('error.title')}
      retryLabel={t('error.retry')}
    />
  );
};

export default TransactionsError;
