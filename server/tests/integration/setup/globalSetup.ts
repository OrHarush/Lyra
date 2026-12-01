import { MongoMemoryReplSet } from 'mongodb-memory-server';

let replSet: MongoMemoryReplSet;

// A replica set, not a standalone: workspace create/leave/remove use multi-document transactions.
export const setup = async () => {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  process.env.TEST_MONGO_URI = replSet.getUri();
};

export const teardown = async () => {
  await replSet?.stop();
};
