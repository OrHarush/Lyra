import { AnnouncementId } from '@lyra/shared';
import { SvgIconComponent } from '@mui/icons-material';
import EventRepeatIcon from '@mui/icons-material/EventRepeat';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import ShowChartIcon from '@mui/icons-material/ShowChart';

import mcpConnectorsArt from '@/assets/announcements/mcp-connectors.webp';

export const ANNOUNCEMENT_ICONS: Record<AnnouncementId, SvgIconComponent> = {
  'mcp-connectors': HubOutlinedIcon,
  'fixed-expenses': EventRepeatIcon,
  investments: ShowChartIcon,
};

// Where a feature has art it replaces the icon above.
export const ANNOUNCEMENT_ART: Partial<Record<AnnouncementId, string>> = {
  'mcp-connectors': mcpConnectorsArt,
};
