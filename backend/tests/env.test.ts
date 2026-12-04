import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('storage environment compatibility', () => {
  it('accepts S3_PUBLIC_URL as the public base URL alias', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('DATABASE_URL', 'mysql://test:test@localhost:3306/test');
    vi.stubEnv('SESSION_SECRET', 'test-session-secret-at-least-32-chars-long');
    vi.stubEnv('CAPTCHA_SECRET', 'test-captcha-secret-at-least-32-chars-long');
    vi.stubEnv('STORAGE_DRIVER', 's3');
    vi.stubEnv('S3_BUCKET', 'property-images');
    vi.stubEnv('S3_ACCESS_KEY_ID', 'test-access-key');
    vi.stubEnv('S3_SECRET_ACCESS_KEY', 'test-secret-key');
    vi.stubEnv('S3_PUBLIC_URL', 'https://images.example.test/property-images');
    vi.stubEnv('S3_PUBLIC_BASE_URL', undefined);

    vi.resetModules();
    const { env } = await import('../src/config/env.js');

    expect(env.S3_PUBLIC_BASE_URL).toBe('https://images.example.test/property-images');
  });
});
