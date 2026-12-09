import { Skeleton } from '@mui/material';

const AttachmentPreviewSkeleton = () => (
  <Skeleton
    variant="rounded"
    sx={{
      height: '60vh',
      minHeight: 320,
      maxWidth: '100%',
      aspectRatio: '210 / 297',
      transform: 'none',
      mx: 'auto',
    }}
  />
);

export default AttachmentPreviewSkeleton;
