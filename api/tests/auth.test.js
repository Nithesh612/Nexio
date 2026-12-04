const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const jwt = require('jsonwebtoken');

require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const { requireAuth, requireAdmin } = require('../middleware/auth');

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; }
  };
}

test('requireAuth rejects missing Authorization header with 401', () => {
  const req = { headers: {} };
  const res = mockRes();
  let nextCalled = false;
  requireAuth(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
});

test('requireAuth rejects malformed/invalid JWT with 401', () => {
  const req = { headers: { authorization: 'Bearer invalid.token.here' } };
  const res = mockRes();
  let nextCalled = false;
  requireAuth(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
});

test('requireAuth rejects expired JWT with 401', () => {
  const secret = process.env.JWT_SECRET || 'test-secret';
  process.env.JWT_SECRET = secret;
  const expiredToken = jwt.sign({ email: 'admin@nexio.dev', role: 'admin' }, secret, { expiresIn: '-10s' });
  const req = { headers: { authorization: `Bearer ${expiredToken}` } };
  const res = mockRes();
  let nextCalled = false;
  requireAuth(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.match(res.body.error, /expired/i);
});

test('requireAuth accepts valid JWT and attaches req.user', () => {
  const secret = process.env.JWT_SECRET || 'test-secret';
  process.env.JWT_SECRET = secret;
  const token = jwt.sign({ email: 'admin@nexio.dev', role: 'admin' }, secret, { expiresIn: '1h' });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = mockRes();
  let nextCalled = false;
  requireAuth(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.equal(req.user.email, 'admin@nexio.dev');
  assert.equal(req.user.role, 'admin');
});

test('requireAdmin blocks non-admin with 403 and allows admin', () => {
  const res1 = mockRes();
  let next1 = false;
  requireAdmin({ user: { role: 'user' } }, res1, () => { next1 = true; });
  assert.equal(next1, false);
  assert.equal(res1.statusCode, 403);

  const res2 = mockRes();
  let next2 = false;
  requireAdmin({ user: { role: 'admin' } }, res2, () => { next2 = true; });
  assert.equal(next2, true);
});

test('all API route modules load cleanly', () => {
  assert.ok(require('../routes/hub'));
  assert.ok(require('../routes/users'));
  assert.ok(require('../routes/aiTools'));
  assert.ok(require('../routes/skills'));
  assert.ok(require('../routes/editing/editing'));
});
