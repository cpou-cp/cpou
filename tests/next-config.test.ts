import assert from 'node:assert/strict';
import test from 'node:test';
import nextConfig from '../next.config.ts';

test('PGlite stays external to the Next.js server bundle', () => {
  assert.ok(nextConfig.serverExternalPackages?.includes('@electric-sql/pglite'));
  assert.ok(!nextConfig.transpilePackages?.includes('@electric-sql/pglite'));
});
