import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

import SettingsModal from '@/components/features/users/SettingsModal';
import { SettingsTabKey } from '@/components/features/users/SettingsModal/types';

interface SettingsDialogContextValue {
  isSettingsOpen: boolean;
  openSettings: (tab?: SettingsTabKey) => void;
}

const SettingsDialogContext = createContext<SettingsDialogContextValue | undefined>(undefined);

// Settings lives above the sidebar so other features (like a What's New tour) can open it on a
// specific tab, and so it survives the mobile drawer that opens it closing.
export const SettingsDialogProvider = ({ children }: { children: ReactNode }) => {
  const [openTab, setOpenTab] = useState<SettingsTabKey | null>(null);

  const value = useMemo(
    () => ({
      isSettingsOpen: openTab !== null,
      openSettings: (tab: SettingsTabKey = 'general') => setOpenTab(tab),
    }),
    [openTab]
  );

  const closeSettings = () => setOpenTab(null);

  return (
    <SettingsDialogContext.Provider value={value}>
      {children}
      {openTab && (
        <SettingsModal key={openTab} isOpen closeDialog={closeSettings} initialTab={openTab} />
      )}
    </SettingsDialogContext.Provider>
  );
};

export const useSettingsDialog = () => {
  const context = useContext(SettingsDialogContext);

  if (!context) {
    throw new Error('useSettingsDialog must be used within SettingsDialogProvider');
  }

  return context;
};
