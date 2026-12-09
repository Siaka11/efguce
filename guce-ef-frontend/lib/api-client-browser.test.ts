import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import apiClient from './api-client-browser';

const mock = new MockAdapter(apiClient);

describe('api-client-browser', () => {
  beforeEach(() => {
    mock.reset();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends cookies (withCredentials) and no Authorization header', async () => {
    mock.onGet('/api/v1/ping').reply((config) => {
      return [200, {
        withCredentials: config.withCredentials === true,
        hadAuth: !!config.headers?.Authorization,
      }];
    });

    const res = await apiClient.get('/api/v1/ping');
    expect(res.data.withCredentials).toBe(true);
    expect(res.data.hadAuth).toBe(false);
  });

  it('attaches a unique X-Correlation-ID per request', async () => {
    const seen: string[] = [];
    mock.onGet('/api/v1/probe').reply((config) => {
      seen.push(String(config.headers?.['X-Correlation-ID'] ?? ''));
      return [200, {}];
    });

    await apiClient.get('/api/v1/probe');
    await apiClient.get('/api/v1/probe');
    expect(seen).toHaveLength(2);
    expect(seen[0]).toBeTruthy();
    expect(seen[1]).toBeTruthy();
    expect(seen[0]).not.toBe(seen[1]);
  });

  it('does not redirect on 401 for auth endpoints', async () => {
    const original = window.location.href;
    mock.onPost('/api/v1/auth/login').reply(401);

    await expect(apiClient.post('/api/v1/auth/login', {})).rejects.toBeDefined();
    expect(window.location.href).toBe(original);
  });
});
