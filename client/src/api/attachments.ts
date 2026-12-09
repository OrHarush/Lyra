import { AttachmentDto } from '@lyra/shared';

import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';

import api from './axios';

const FILE_TRANSFER_TIMEOUT_MS = 120_000;

export const uploadAttachment = async (transactionId: string, file: File) => {
  const body = new FormData();
  // Sent as its own field because multipart file names are decoded as latin1 and garble Hebrew.
  body.append('name', file.name);
  body.append('file', file);

  const response = await api.post<ApiResponse<AttachmentDto>>(
    API_ROUTES.TRANSACTION_ATTACHMENTS(transactionId),
    body,
    { timeout: FILE_TRANSFER_TIMEOUT_MS }
  );

  return response.data.data;
};

export const fetchAttachmentBlob = async (transactionId: string, fileId: string) => {
  const response = await api.get<Blob>(API_ROUTES.TRANSACTION_ATTACHMENT(transactionId, fileId), {
    responseType: 'blob',
    timeout: FILE_TRANSFER_TIMEOUT_MS,
  });

  return response.data;
};

export const deleteAttachment = async (transactionId: string, fileId: string) => {
  await api.delete(API_ROUTES.TRANSACTION_ATTACHMENT(transactionId, fileId));
};
