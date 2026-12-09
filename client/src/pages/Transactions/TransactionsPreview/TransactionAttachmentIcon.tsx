import { AttachmentDto } from '@lyra/shared';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useOpen } from '@/hooks/common/useOpen';
import AttachmentPreviewDialog from '@/pages/Transactions/components/Attachments/AttachmentPreviewDialog';

interface TransactionAttachmentIconProps {
  transactionId: string;
  attachments: AttachmentDto[];
}

const TransactionAttachmentIcon = ({
  transactionId,
  attachments,
}: TransactionAttachmentIconProps) => {
  const { t } = useTranslation('transactions');
  const isSmallScreen = useIsSmallScreen();
  const [isPreviewOpen, openPreview, closePreview] = useOpen();

  // Dialogs render in a portal but React still bubbles their clicks to the row, which would open the edit sheet.
  return (
    <Box component="span" sx={{ display: 'inline-flex' }} onClick={event => event.stopPropagation()}>
      <Box
        component="span"
        role="button"
        aria-label={t('attachments.openFiles', { count: attachments.length })}
        sx={{
          display: 'inline-flex',
          cursor: 'pointer',
          position: 'relative',
          '&::after': { content: '""', position: 'absolute', inset: -14 },
        }}
        onClick={openPreview}
      >
        <AttachFileIcon
          sx={{
            fontSize: isSmallScreen ? 16 : 19,
            color: 'text.secondary',
            opacity: 0.6,
            flexShrink: 0,
            transform: 'rotate(45deg)',
          }}
        />
      </Box>
      {isPreviewOpen && (
        <AttachmentPreviewDialog
          isOpen
          closeDialog={closePreview}
          transactionId={transactionId}
          attachments={attachments}
        />
      )}
    </Box>
  );
};

export default TransactionAttachmentIcon;
