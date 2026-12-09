import { Box } from '@mui/material';

import AttachmentPdfFirstPage from '@/pages/Transactions/components/Attachments/AttachmentPdfFirstPage';
import { isAndroidDevice } from '@/utils/device';

interface AttachmentPreviewContentProps {
  url: string;
  blob: Blob;
  mime: string;
  name: string;
}

const AttachmentPreviewContent = ({ url, blob, mime, name }: AttachmentPreviewContentProps) => {
  if (mime === 'application/pdf' && isAndroidDevice()) {
    return <AttachmentPdfFirstPage blob={blob} name={name} />;
  }

  if (mime === 'application/pdf') {
    return (
      <Box
        component="iframe"
        src={url}
        title={name}
        sx={{ width: '100%', height: '60vh', minHeight: 320, border: 0, borderRadius: 1 }}
      />
    );
  }

  return (
    <Box
      component="img"
      src={url}
      alt={name}
      sx={{ width: '100%', maxHeight: '60vh', objectFit: 'contain', borderRadius: 1 }}
    />
  );
};

export default AttachmentPreviewContent;
