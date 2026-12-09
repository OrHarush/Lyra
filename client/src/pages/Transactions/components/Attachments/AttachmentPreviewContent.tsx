import { Box } from '@mui/material';

interface AttachmentPreviewContentProps {
  url: string;
  mime: string;
  name: string;
}

const AttachmentPreviewContent = ({ url, mime, name }: AttachmentPreviewContentProps) => {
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
