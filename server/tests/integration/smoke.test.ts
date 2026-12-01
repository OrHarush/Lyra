import { describe, expect, it } from 'vitest';

import { asUser } from './helpers/api';
import { createWorld } from './helpers/factories';

describe('integration harness', () => {
  it('serves an authenticated request against the in-memory database', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).get('/api/accounts');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });
});
