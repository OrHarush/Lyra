import { useState } from 'react';

const STORAGE_KEY = 'lyra_transactions_details_shown';

const readIsDetailsShown = (): boolean => localStorage.getItem(STORAGE_KEY) === 'true';

export const useTransactionDetailsPreference = () => {
  const [isDetailsShown, setIsDetailsShown] = useState(readIsDetailsShown);

  const toggleDetails = () => {
    const next = !isDetailsShown;

    localStorage.setItem(STORAGE_KEY, String(next));
    setIsDetailsShown(next);
  };

  return { isDetailsShown, toggleDetails };
};
