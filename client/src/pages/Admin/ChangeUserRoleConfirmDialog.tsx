import { USER_ROLES } from '@lyra/shared';
import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import LyraDialog, { BaseDialogProps } from '@/components/dialogs/LyraDialog';
import Row from '@/components/shared/layout/containers/Row';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { AdminUserDto } from '@/types/Admin';

import { useChangeUserRole } from './useChangeUserRole';

interface ChangeUserRoleConfirmDialogProps extends BaseDialogProps {
  user: AdminUserDto;
}

const ChangeUserRoleConfirmDialog = ({
  isOpen,
  closeDialog,
  user,
}: ChangeUserRoleConfirmDialogProps) => {
  const { t } = useTranslation('admin');
  const { alertSuccess, alertError } = useSnackbar();

  const isRemoving = user.role === USER_ROLES.ADMIN;
  const action = isRemoving ? 'revoke' : 'grant';

  const changeRole = useChangeUserRole({
    userId: user.id,
    onSuccess: () => {
      alertSuccess(t(`userPreview.confirm.${action}Success`, { name: user.name }));
      closeDialog();
    },
    onError: () => alertError(t('userPreview.confirm.error')),
  });

  const submitRoleChange = () =>
    changeRole.mutate({ role: isRemoving ? USER_ROLES.USER : USER_ROLES.ADMIN });

  return (
    <LyraDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t(`userPreview.confirm.${action}Title`, { name: user.name })}
      maxWidth="xs"
      forceDialog
    >
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {t(`userPreview.confirm.${action}Body`)}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Row spacing={1} sx={{ px: 2, pb: 1 }}>
          <Button variant="outlined" onClick={closeDialog} disabled={changeRole.isPending}>
            {t('userPreview.confirm.cancel')}
          </Button>
          <Button
            variant="contained"
            color={isRemoving ? 'error' : 'primary'}
            onClick={submitRoleChange}
            disabled={changeRole.isPending}
          >
            {t(`userPreview.confirm.${action}Button`)}
          </Button>
        </Row>
      </DialogActions>
    </LyraDialog>
  );
};

export default ChangeUserRoleConfirmDialog;
