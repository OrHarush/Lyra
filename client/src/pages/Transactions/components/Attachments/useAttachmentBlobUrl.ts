import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { fetchAttachmentBlob } from '@/api/attachments';
import { queryKeys } from '@/constants/queryKeys';

// The file is fetched with the auth header, so it can't be pointed at by a plain <img src>.
export const useAttachmentBlobUrl = (transactionId: string, fileId: string, enabled: boolean) => {
  const query = useQuery({
    queryKey: queryKeys.transactionAttachment(transactionId, fileId),
    queryFn: () => fetchAttachmentBlob(transactionId, fileId),
    enabled,
    staleTime: Infinity,
    gcTime: 60_000,
  });
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!query.data) {
      setUrl(null);

      return undefined;
    }

    const objectUrl = URL.createObjectURL(query.data);
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [query.data]);

  return {
    url,
    blob: query.data,
    isLoading: query.isLoading || (query.isSuccess && !url),
    isError: query.isError,
    refetch: query.refetch,
  };
};
