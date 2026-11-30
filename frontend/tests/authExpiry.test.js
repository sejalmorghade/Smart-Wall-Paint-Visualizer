import { AxiosError } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, subscribeToAuthExpired } from '../src/services/api.js';

function requestWithUnauthorizedResponse(url) {
  return api.get(url, {
    adapter: (config) => {
      const response = {
        data: { message: 'Unauthorized' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
      };
      return Promise.reject(
        new AxiosError('Request failed with status code 401', 'ERR_BAD_REQUEST', config, null, response)
      );
    },
  });
}

describe('API authentication expiry handling', () => {
  let unsubscribe;

  afterEach(() => {
    unsubscribe?.();
    unsubscribe = undefined;
  });

  it('notifies auth state subscribers for a protected API 401', async () => {
    const onAuthExpired = vi.fn();
    unsubscribe = subscribeToAuthExpired(onAuthExpired);

    await expect(requestWithUnauthorizedResponse('/projects')).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(onAuthExpired).toHaveBeenCalledOnce();
  });

  it.each(['/auth/login', '/auth/register', '/auth/csrf', '/auth/logout'])(
    'does not notify auth state subscribers for a 401 from %s',
    async (url) => {
      const onAuthExpired = vi.fn();
      unsubscribe = subscribeToAuthExpired(onAuthExpired);

      await expect(requestWithUnauthorizedResponse(url)).rejects.toMatchObject({
        response: { status: 401 },
      });

      expect(onAuthExpired).not.toHaveBeenCalled();
    }
  );
});
