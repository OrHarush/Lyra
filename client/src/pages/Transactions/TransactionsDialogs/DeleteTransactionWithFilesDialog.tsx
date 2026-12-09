import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import LyraDialog, { BaseDialogProps } from '@/components/dialogs/LyraDialog';

interface DeleteTransactionWithFilesDialogProps extends BaseDialogProps {
  fileCount: number;
  confirmDelete: () => void;
}

const DeleteTransactionWithFilesDialog = ({
  isOpen,
  closeDialog,
  fileCount,
  confirmDelete,
}: DeleteTransactionWithFilesDialogProps) => {
  const { t } = useTranslation('transactions');
  const { t: tCommon } = useTranslation('common');

  return (
    <LyraDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t('deleteWithFiles.title')}
      titleIcon={WarningAmberRoundedIcon}
      forceDialog
    >
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {t('deleteWithFiles.body', { count: fileCount })}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={closeDialog}>
          {tCommon('buttons.cancel')}
        </Button>
        <Button variant="contained" color="error" onClick={confirmDelete}>
          {t('deleteWithFiles.confirm')}
        </Button>
      </DialogActions>
    </LyraDialog>
  );
};

export default DeleteTransactionWithFilesDialog;
