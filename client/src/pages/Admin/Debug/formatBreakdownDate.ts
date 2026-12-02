import 'dayjs/locale/he';

import dayjs from 'dayjs';

export const formatBreakdownDate = (iso: string): string =>
  dayjs(iso).locale('he').format('DD MMM YYYY');
