const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const userData = require('../src/data/userData');

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    // Port 0 picks a free port so tests never clash with npm run dev
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

beforeEach(async () => {
  await userData.reset();
});

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('User CRUD API', () => {
  it('GET / returns API health message', async () => {
    const res = await request('/');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, {
      success: true,
      message: 'User API is running',
    });
  });

  it('GET /api/users returns empty array initially', async () => {
    const res = await request('/api/users');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.count, 0);
    assert.deepEqual(res.body.data, []);
  });

  it('POST /api/users creates a user and normalizes name and email', async () => {
    const res = await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({
        name: '  Alice Johnson  ',
        email: '  ALICE@Example.com ',
        age: 24,
      }),
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.id, 1);
    assert.equal(res.body.data.name, 'Alice Johnson');
    assert.equal(res.body.data.email, 'alice@example.com');
    assert.equal(res.body.data.age, 24);
    assert.ok(res.body.data.createdAt);
    assert.ok(res.body.data.updatedAt);
  });

  it('POST /api/users rejects duplicate emails with 409', async () => {
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Alice', email: 'alice@example.com', age: 24 }),
    });

    const dup = await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Alice Two', email: 'ALICE@example.com', age: 30 }),
    });

    assert.equal(dup.status, 409);
    assert.equal(dup.body.success, false);
  });

  it('POST /api/users rejects invalid fields with 400 and error list', async () => {
    const res = await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'A', email: 'not-an-email', age: '25' }),
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.errors.length, 3);
  });

  it('GET /api/users/:id returns a single user', async () => {
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Bob', email: 'bob@example.com', age: 28 }),
    });

    const res = await request('/api/users/1');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.name, 'Bob');
  });

  it('GET /api/users/:id returns 404 when user does not exist', async () => {
    const res = await request('/api/users/999');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('GET /api/users/:id returns 400 for invalid id', async () => {
    const res = await request('/api/users/abc');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('PUT /api/users/:id updates an existing user', async () => {
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Carol', email: 'carol@example.com', age: 22 }),
    });

    const res = await request('/api/users/1', {
      method: 'PUT',
      body: JSON.stringify({ name: 'Carol Smith', email: 'carol@example.com', age: 23 }),
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.name, 'Carol Smith');
    assert.equal(res.body.data.age, 23);
  });

  it('PUT /api/users/:id rejects email already owned by another user', async () => {
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'User One', email: 'one@example.com', age: 20 }),
    });
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'User Two', email: 'two@example.com', age: 21 }),
    });

    const res = await request('/api/users/2', {
      method: 'PUT',
      body: JSON.stringify({ name: 'User Two', email: 'one@example.com', age: 21 }),
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('PUT /api/users/:id returns 404 for missing user', async () => {
    const res = await request('/api/users/42', {
      method: 'PUT',
      body: JSON.stringify({ name: 'Ghost', email: 'ghost@example.com', age: 30 }),
    });

    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('PATCH /api/users/:id partially updates only provided fields', async () => {
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Eve', email: 'eve@example.com', age: 26 }),
    });

    const res = await request('/api/users/1', {
      method: 'PATCH',
      body: JSON.stringify({ age: 27 }),
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.name, 'Eve');
    assert.equal(res.body.data.email, 'eve@example.com');
    assert.equal(res.body.data.age, 27);
  });

  it('PATCH /api/users/:id rejects empty object with 400', async () => {
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Eve', email: 'eve@example.com', age: 26 }),
    });

    const res = await request('/api/users/1', {
      method: 'PATCH',
      body: JSON.stringify({}),
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('PATCH /api/users/:id rejects duplicate email owned by another user', async () => {
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'One', email: 'one@example.com', age: 20 }),
    });
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Two', email: 'two@example.com', age: 21 }),
    });

    const res = await request('/api/users/2', {
      method: 'PATCH',
      body: JSON.stringify({ email: 'one@example.com' }),
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('GET /api/users supports search and pagination query params', async () => {
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Alice One', email: 'alice1@example.com', age: 21 }),
    });
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Bob Two', email: 'bob@example.com', age: 22 }),
    });
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Alice Three', email: 'alice3@example.com', age: 23 }),
    });

    const searchRes = await request('/api/users?search=alice');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.count, 2);

    const pageRes = await request('/api/users?page=2&limit=2');
    assert.equal(pageRes.status, 200);
    assert.equal(pageRes.body.count, 1);
    assert.equal(pageRes.body.total, 3);
    assert.equal(pageRes.body.page, 2);
    assert.equal(pageRes.body.limit, 2);
    assert.equal(pageRes.body.totalPages, 2);
  });

  it('GET /api/users rejects invalid pagination params with 400', async () => {
    const res = await request('/api/users?page=0&limit=abc');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('DELETE /api/users/:id deletes an existing user', async () => {
    await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: 'Dave', email: 'dave@example.com', age: 31 }),
    });

    const delRes = await request('/api/users/1', { method: 'DELETE' });
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.data.email, 'dave@example.com');

    const getRes = await request('/api/users/1');
    assert.equal(getRes.status, 404);
  });

  it('returns 400 on malformed JSON body', async () => {
    const res = await request('/api/users', {
      method: 'POST',
      body: '{ invalid json',
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, 'Invalid JSON payload');
  });

  it('returns 404 on unknown route', async () => {
    const res = await request('/api/unknown');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });
});
