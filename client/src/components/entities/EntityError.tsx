import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { Button, Typography } from '@mui/material';

import EntityPlaceholderContainer from '@/components/entities/EntityPlaceholderContainer';
import { EntityName } from '@/constants/entities';

interface EntityErrorProps {
  entityName: EntityName;
  refetch: () => void;
  message?: string;
  retryLabel?: string;
}

const EntityError = ({
  entityName,
  refetch,
  message = `Failed to load ${entityName}`,
  retryLabel = 'Retry',
}: EntityErrorProps) => (
  <EntityPlaceholderContainer>
    <ErrorOutlineIcon sx={{ fontSize: 48, color: 'error.main', opacity: 0.8 }} />
    <Typography variant="body1" color="error">
      {message}
    </Typography>
    <Button
      variant="outlined"
      size="medium"
      color="error"
      sx={{ minWidth: '120px' }}
      onClick={refetch}
    >
      {retryLabel}
    </Button>
  </EntityPlaceholderContainer>
);

export default EntityError;
