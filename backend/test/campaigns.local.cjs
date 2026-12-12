// Run from backend after build and migrations, with the local API running.
require('dotenv').config({ quiet: true });
const assert = require('node:assert/strict');
const { randomUUID, randomBytes } = require('node:crypto');
const { Client } = require('pg');
const { hashPassword } = require('../dist/security');

const connectionString = process.env.DATABASE_URL;
assert.equal(process.env.NODE_ENV, 'development');
assert.ok(['localhost', '127.0.0.1'].includes(new URL(connectionString).hostname));
const db = new Client({ connectionString });
const api = 'http://localhost:3000/api';
const ids = [];
const password = 'Test9-' + randomBytes(8).toString('hex');
async function account(role, name) {
  const id = randomUUID();
  const email = name + '-' + id.slice(0, 6) + '@example.test';
  await db.query('INSERT INTO users(id,email,password_hash,role,display_name,email_verified_at) VALUES($1,$2,$3,$4,$5,now())',
    [id, email, await hashPassword(password), role, name]);
  ids.push(id);
  if (role === 'brand') {
    await db.query("INSERT INTO brand_profiles(user_id,company_name,contact_name,industry) VALUES($1,$2,'Ana Test','Lifestyle')", [id, name]);
  } else {
    await db.query("INSERT INTO creator_profiles(user_id,username,main_platform,category) VALUES($1,$2,'instagram','Lifestyle')", [id, name + id.slice(0, 6)]);
  }
  return email;
}

async function login(email) {
  const res = await fetch(api + '/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  assert.ok(res.ok, 'Login ' + res.status);
  return res.headers.get('set-cookie').split(';')[0];
}

async function request(cookie, method, path, body, expected = 200, endpoint = '/brand/campaigns', retry = true) {
  const res = await fetch(api + endpoint + path, {
    method, headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (res.status === 429 && retry) {
    const seconds = Number(res.headers.get('retry-after')) || 60;
    console.log('Waiting for rate limit reset', seconds);
    await new Promise(resolve => setTimeout(resolve, (seconds + 1) * 1000));
    return request(cookie, method, path, body, expected, endpoint, false);
  }
  const data = await res.json();
  assert.equal(res.status, expected, method + ' ' + path + ' ' + JSON.stringify(data));
  return data;
}

async function run() {
  await db.connect();
  let keep = false;
  try {
    const first = await account('brand', 'luna');
    const second = await account('brand', 'iris');
    const creator = await account('creator', 'ana');
    if (process.argv.includes('--accounts')) {
      console.log({ first, second, creator, password });
      keep = true;
      return;
    }
    const a = await login(first), b = await login(second);
    await request('', 'GET', '', undefined, 401);
    await request(await login(creator), 'GET', '', undefined, 403);
    const draft = {
      name: 'Luna', productName: 'Ser', type: 'hybrid', objective: 'Awareness', budget: 500,
      startDate: '2027-01-01', endDate: '2027-01-31', channels: ['instagram'], status: 'draft',
      brief: 'Prezintă produsul în lumină naturală.', targetAudience: '', deliverables: ['1 Reel'],
    };
    if (process.argv.includes('--credits')) {
      await require('./credits.local.cjs')({a,b,creator:await login(creator),request});
      return;
    }
    if (process.argv.includes('--collaborations') || process.argv.includes('--licenses')) {
      const other = await account('creator', 'mara');
      const suite = process.argv.includes('--licenses') ? './licenses.local.cjs' : './collaborations.local.cjs';
      await require(suite)({
        a,b,creator:await login(creator),other:await login(other),
        creatorId:ids[2],otherId:ids[3],request,draft,
      });
      return;
    }
    for (const invalid of [{ budget: 499 }, { channels: [] }, { channels: ['tiktok','tiktok'] },
      { endDate: '2026-01-01' }, { brief: 'scurt' }, { name: '  ' }, { status: 'completed' },
      { deliverables: Array(31).fill('Clip') }, { brandId: ids[1] }]) {
      await request(a, 'POST', '', { ...draft, ...invalid }, 400);
    }
    const path = '/' + (await request(a, 'POST', '', draft, 201)).id;
    assert.deepEqual(await request(b, 'GET', ''), []);
    await request(b, 'GET', path, undefined, 404);
    await request(b, 'PUT', path, draft, 404);
    await request(b, 'PATCH', path, { status: 'active' }, 404);
    await request(a, 'PATCH', path, { status: 'paused' }, 409);
    await request(a, 'PUT', path, { ...draft, budget: 725.50 });
    assert.equal((await request(a, 'GET', path)).budget, 725.50);
    for (const status of ['active','paused','active','completed']) {
      assert.equal((await request(a, 'PATCH', path, { status })).status, status);
    }
    await request(a, 'PUT', path, draft, 409);
    await request(a, 'PATCH', path, { status: 'active' }, 409);
    await request(a, 'POST', '', { ...draft, status: 'active' }, 201);
    assert.equal((await request(a, 'GET', '')).length, 2);
    console.log('Campaign API checks passed');
  } finally {
    if (!keep) await db.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [ids]);
    await db.end();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
