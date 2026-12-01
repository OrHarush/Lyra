import request from 'supertest';

import app from '../../../src/app';
import { bearer, signTestToken } from '../../helpers/tokens';

export const asUser = (userId: string) => {
  const auth = bearer(signTestToken({ userId }));

  return {
    get: (url: string) => request(app).get(url).set('Authorization', auth),
    post: (url: string, body?: object) => request(app).post(url).set('Authorization', auth).send(body),
    put: (url: string, body?: object) => request(app).put(url).set('Authorization', auth).send(body),
    patch: (url: string, body?: object) => request(app).patch(url).set('Authorization', auth).send(body),
    delete: (url: string, body?: object) =>
      request(app).delete(url).set('Authorization', auth).send(body),
  };
};

export const anonymous = () => request(app);
