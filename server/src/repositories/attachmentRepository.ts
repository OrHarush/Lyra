import mongoose, { Types } from 'mongoose';
import { Readable } from 'stream';

const BUCKET_NAME = 'attachments';

interface AttachmentFileMetadata {
  workspaceId: string;
  transactionId: string;
}

const getBucket = () => {
  const db = mongoose.connection.db;

  if (!db) {
    throw new Error('Database connection is not ready');
  }

  return new mongoose.mongo.GridFSBucket(db, { bucketName: BUCKET_NAME });
};

export const uploadFile = (
  buffer: Buffer,
  filename: string,
  metadata: AttachmentFileMetadata
): Promise<Types.ObjectId> =>
  new Promise((resolve, reject) => {
    const stream = getBucket().openUploadStream(filename, { metadata });

    stream.once('error', reject);
    stream.once('finish', () => resolve(stream.id as Types.ObjectId));
    Readable.from(buffer).pipe(stream);
  });

export const openDownloadStream = (fileId: Types.ObjectId) =>
  getBucket().openDownloadStream(fileId);

// A missing file is already the desired end state, so it is not an error.
export const deleteFile = async (fileId: Types.ObjectId) => {
  try {
    await getBucket().delete(fileId);
  } catch (err) {
    if (err instanceof Error && err.message.includes('FileNotFound')) {
      return;
    }

    throw err;
  }
};

export const findFileIdsByWorkspace = async (workspaceId: string): Promise<Types.ObjectId[]> => {
  const files = await getBucket()
    .find({ 'metadata.workspaceId': workspaceId }, { projection: { _id: 1 } })
    .toArray();

  return files.map(file => file._id as Types.ObjectId);
};

export const findAllFileIds = async (): Promise<Types.ObjectId[]> => {
  const files = await getBucket().find({}, { projection: { _id: 1 } }).toArray();

  return files.map(file => file._id as Types.ObjectId);
};
