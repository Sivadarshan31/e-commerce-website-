import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../server.js';
import { generateToken } from '../utils/generateToken.js';

function startTestServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${address.port}`,
      });
    });
  });
}

test('API health, route protection, and error handling', async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => server.close());

  await t.test('GET /api/health returns ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'nova-store-api');
  });

  await t.test('Unknown route returns 404 JSON error', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.match(body.message, /Route not found/);
  });

  await t.test('Protected endpoints reject unauthenticated requests with 401', async () => {
    const checks = [
      ['GET', '/api/auth/me'],
      ['POST', '/api/orders'],
      ['GET', '/api/orders/my-orders'],
      ['GET', '/api/admin/dashboard'],
      ['POST', '/api/products'],
    ];
    for (const [method, endpoint] of checks) {
      const res = await fetch(`${baseUrl}${endpoint}`, { method });
      assert.equal(res.status, 401, `${method} ${endpoint} should return 401`);
    }
  });

  await t.test('Invalid JWT token returns 401', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(res.status, 401);
  });

  await t.test('POST /api/auth/login rejects malformed input with 400', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '' }),
    });
    assert.equal(res.status, 400);
  });

  await t.test('POST /api/auth/register rejects weak password with 400', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'test@example.com', password: '123' }),
    });
    assert.equal(res.status, 400);
  });

  await t.test('GET /api/products/:id rejects non-numeric product ID with 400', async () => {
    const res = await fetch(`${baseUrl}/api/products/invalid-id`);
    assert.equal(res.status, 400);
  });

  await t.test('generateToken creates a valid 3-segment JWT string', () => {
    const token = generateToken({ userId: 1, role: 'user' });
    assert.equal(token.split('.').length, 3);
  });
});
