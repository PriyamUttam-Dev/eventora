/**
 * End-to-end API tests: real Express app + a throwaway in-memory MongoDB.
 * Run with `npm test` (NODE_ENV=test disables rate limits and real email).
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { ensureAdmin } from '../src/services/seed.js';
import { Event } from '../src/models/Event.js';
import { testCodes } from '../src/services/otp.js';

let mongo;
let app;

const DAY = 24 * 60 * 60 * 1000;

const org = (n) => ({ name: `Org ${n}`, email: `org${n}@test.dev`, phone: '+919876543210', password: 'Passw0rd!' });

function eventBody(overrides = {}) {
  const start = new Date(Date.now() + 30 * DAY);
  return {
    name: 'Test Conf 2027',
    description: 'A conference used by the automated test-suite.',
    category: 'Conference',
    startsAt: start.toISOString(),
    endsAt: new Date(start.getTime() + 8 * 60 * 60 * 1000).toISOString(),
    mode: 'online',
    organizer: { name: 'Org', email: 'org@test.dev' },
    maxRegistrations: 3,
    tickets: [
      { name: 'General', quantity: 2 },
      { name: 'VIP', quantity: 1 },
    ],
    ...overrides,
  };
}

const codeFor = (email, purpose = 'verify-email') => testCodes.get(`${purpose}:${email}`);

/** Signs up and enters the emailed code, like a real user. Returns a logged-in agent. */
async function signup(n) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/register').send(org(n));
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.equal(res.body.verificationRequired, true);
  const email = org(n).email;
  const verified = await agent.post('/api/auth/verify-email').send({ email, code: codeFor(email) });
  assert.equal(verified.status, 200, JSON.stringify(verified.body));
  return agent;
}

async function createPublishedEvent(agent, overrides) {
  const created = await agent.post('/api/events').send(eventBody(overrides));
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const { event } = created.body;
  const pub = await agent.post(`/api/events/${event._id}/status`).send({ action: 'publish' });
  assert.equal(pub.status, 200, JSON.stringify(pub.body));
  return pub.body.event;
}

function register(event, { email, ticket = 0, fullName = 'Test Person', phone = '+919811122233' } = {}) {
  return request(app)
    .post(`/api/public/events/${event.slug}/register`)
    .field('ticketId', event.tickets[ticket]._id)
    .field('answers', JSON.stringify({ fullName, email, phone }));
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('eventora-test'));
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  await ensureAdmin();
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('email OTP', () => {
  test('a new account cannot log in until the emailed code is entered', async () => {
    const agent = request.agent(app);
    const body = org(50);
    assert.equal((await agent.post('/api/auth/register').send(body)).status, 201);
    assert.equal((await agent.get('/api/auth/me')).status, 401, 'no session before verification');

    const login = await agent.post('/api/auth/login').send({ email: body.email, password: body.password });
    assert.equal(login.status, 403);
    assert.equal(login.body.errors.code, 'EMAIL_NOT_VERIFIED');

    const bad = await agent.post('/api/auth/verify-email').send({ email: body.email, code: '000000' === codeFor(body.email) ? '111111' : '000000' });
    assert.equal(bad.status, 400);

    const ok = await agent.post('/api/auth/verify-email').send({ email: body.email, code: codeFor(body.email) });
    assert.equal(ok.status, 200);
    assert.equal((await agent.get('/api/auth/me')).status, 200);

    // A code works once only.
    const reuse = await request(app).post('/api/auth/verify-email').send({ email: body.email, code: codeFor(body.email) });
    assert.equal(reuse.status, 400);
  });

  test('five wrong codes burn the code', async () => {
    const body = org(51);
    await request(app).post('/api/auth/register').send(body);
    const real = codeFor(body.email);
    const wrong = real === '123456' ? '654321' : '123456';
    for (let i = 0; i < 5; i += 1) {
      assert.equal((await request(app).post('/api/auth/verify-email').send({ email: body.email, code: wrong })).status, 400);
    }
    const late = await request(app).post('/api/auth/verify-email').send({ email: body.email, code: real });
    assert.equal(late.status, 400, 'even the right code fails after too many attempts');
  });

  test('resend is rate limited to one code a minute', async () => {
    const body = org(52);
    await request(app).post('/api/auth/register').send(body);
    const res = await request(app).post('/api/auth/resend-code').send({ email: body.email, purpose: 'verify-email' });
    assert.equal(res.status, 429);
  });

  test('forgot password: same answer for unknown emails, and the code resets the password', async () => {
    await signup(53);
    const email = org(53).email;
    const known = await request(app).post('/api/auth/forgot-password').send({ email });
    const unknown = await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@test.dev' });
    assert.equal(known.status, 200);
    assert.equal(unknown.status, 200);
    assert.equal(known.body.message, unknown.body.message);

    const agent = request.agent(app);
    const reset = await agent
      .post('/api/auth/reset-password')
      .send({ email, code: codeFor(email, 'reset-password'), password: 'NewPassw0rd' });
    assert.equal(reset.status, 200, JSON.stringify(reset.body));
    assert.equal((await agent.get('/api/auth/me')).status, 200, 'reset logs you in');

    assert.equal((await request(app).post('/api/auth/login').send({ email, password: org(53).password })).status, 401);
    assert.equal((await request(app).post('/api/auth/login').send({ email, password: 'NewPassw0rd' })).status, 200);
  });
});

describe('uploads', () => {
  test('images are stored in MongoDB and served back; other types are rejected', async () => {
    const agent = await signup(60);
    // Smallest valid PNG (1x1 transparent pixel).
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
    const up = await agent.post('/api/uploads').attach('file', png, { filename: 'pixel.png', contentType: 'image/png' });
    assert.equal(up.status, 201, JSON.stringify(up.body));
    assert.match(up.body.url, /^\/uploads\/[\w-]+\.png$/);

    const got = await request(app).get(up.body.url);
    assert.equal(got.status, 200);
    assert.equal(got.headers['content-type'], 'image/png');
    assert.equal(Buffer.compare(got.body, png), 0);

    const svg = await agent.post('/api/uploads').attach('file', Buffer.from('<svg/>'), { filename: 'x.svg', contentType: 'image/svg+xml' });
    assert.equal(svg.status, 400);
  });
});

describe('authentication', () => {
  test('signup, me, logout', async () => {
    const agent = await signup(1);
    const me = await agent.get('/api/auth/me');
    assert.equal(me.status, 200);
    assert.equal(me.body.organization.email, 'org1@test.dev');
    assert.equal(me.body.organization.password, undefined, 'password hash must never be returned');

    await agent.post('/api/auth/logout');
    assert.equal((await agent.get('/api/auth/me')).status, 401);
  });

  test('duplicate email is rejected with 409', async () => {
    const res = await request(app).post('/api/auth/register').send(org(1));
    assert.equal(res.status, 409);
  });

  test('wrong password and unknown email give the same generic error', async () => {
    const a = await request(app).post('/api/auth/login').send({ email: 'org1@test.dev', password: 'nope12345' });
    const b = await request(app).post('/api/auth/login').send({ email: 'ghost@test.dev', password: 'nope12345' });
    assert.equal(a.status, 401);
    assert.equal(b.status, 401);
    assert.equal(a.body.message, b.body.message);
  });

  test('weak password fails validation with a field error', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...org(99), password: 'short' });
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.password);
  });

  test('protected routes need a session', async () => {
    assert.equal((await request(app).get('/api/events')).status, 401);
    assert.equal((await request(app).get('/api/dashboard')).status, 401);
  });
});

describe('multi-tenant isolation', () => {
  test("an organization cannot read, edit or delete another organization's event", async () => {
    const a = await signup(10);
    const b = await signup(11);
    const { body } = await a.post('/api/events').send(eventBody({ name: 'Private To A' }));
    const id = body.event._id;

    assert.equal((await b.get(`/api/events/${id}`)).status, 404);
    assert.equal((await b.patch(`/api/events/${id}`).send({ name: 'Hacked' })).status, 404);
    assert.equal((await b.get(`/api/events/${id}/registrations`)).status, 404);
    assert.equal((await b.delete(`/api/events/${id}`)).status, 404);

    const list = await b.get('/api/events');
    assert.equal(list.body.events.length, 0);
    assert.equal((await a.get(`/api/events/${id}`)).status, 200);
  });
});

describe('event rules', () => {
  test('end before start is rejected', async () => {
    const a = await signup(20);
    const start = new Date(Date.now() + 10 * DAY);
    const res = await a.post('/api/events').send(eventBody({ startsAt: start, endsAt: new Date(start - 1000) }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.endsAt);
  });

  test('slugs are unique and readable', async () => {
    const a = await signup(21);
    const one = await a.post('/api/events').send(eventBody({ name: 'TechFest 2099' }));
    const two = await a.post('/api/events').send(eventBody({ name: 'TechFest 2099' }));
    assert.equal(one.body.event.slug, 'techfest-2099');
    assert.equal(two.body.event.slug, 'techfest-2099-2');
  });

  test('drafts are not publicly visible', async () => {
    const a = await signup(22);
    const { body } = await a.post('/api/events').send(eventBody({ name: 'Hidden Draft' }));
    assert.equal((await request(app).get(`/api/public/events/${body.event.slug}`)).status, 404);
  });

  test('ticket quantity cannot drop below seats already sold', async () => {
    const a = await signup(23);
    const ev = await createPublishedEvent(a, { name: 'Sold Check' });
    assert.equal((await register(ev, { email: 'x1@test.dev' })).status, 201);
    const res = await a.put(`/api/events/${ev._id}/tickets`).send({
      maxRegistrations: 3,
      tickets: [
        { _id: ev.tickets[0]._id, name: 'General', quantity: 0 },
        { _id: ev.tickets[1]._id, name: 'VIP', quantity: 1 },
      ],
    });
    assert.equal(res.status, 400);
  });
});

describe('public registration', () => {
  let agent;
  let ev;

  before(async () => {
    agent = await signup(30);
    ev = await createPublishedEvent(agent, { name: 'Capacity Test' });
  });

  test('missing required fields return per-field errors', async () => {
    const res = await request(app)
      .post(`/api/public/events/${ev.slug}/register`)
      .field('ticketId', ev.tickets[0]._id)
      .field('answers', JSON.stringify({ email: 'not-an-email' }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.fullName);
    assert.ok(res.body.errors.email);
  });

  test('valid registration returns a unique id and a ticket', async () => {
    const res = await register(ev, { email: 'p1@test.dev' });
    assert.equal(res.status, 201);
    assert.match(res.body.registrationId, /^EVT-[A-Z0-9]{8}$/);

    const pub = await request(app).get(`/api/public/registrations/${res.body.registrationId}`);
    assert.equal(pub.status, 200);
    assert.notEqual(pub.body.registration.email, 'p1@test.dev', 'email is masked on the public ticket page');
  });

  test('the same email cannot register twice for one event', async () => {
    const res = await register(ev, { email: 'P1@test.dev' });
    assert.equal(res.status, 409);
  });

  test('per-category limit: VIP (1 seat) sells out', async () => {
    assert.equal((await register(ev, { email: 'vip1@test.dev', ticket: 1 })).status, 201);
    const res = await register(ev, { email: 'vip2@test.dev', ticket: 1 });
    assert.equal(res.status, 409);
  });

  test('event-wide limit stops registrations and the event reports sold out', async () => {
    // 3 seats total: p1 + vip1 already in, one General seat left.
    const results = await Promise.all(
      ['r1', 'r2', 'r3', 'r4', 'r5'].map((n) => register(ev, { email: `${n}@test.dev` }))
    );
    const ok = results.filter((r) => r.status === 201).length;
    assert.equal(ok, 1, 'concurrent requests must never oversell');

    const fresh = await Event.findById(ev._id);
    assert.equal(fresh.registeredCount, 3);
    assert.ok(fresh.tickets.every((t) => t.sold <= t.quantity));

    const pub = await request(app).get(`/api/public/events/${ev.slug}`);
    assert.equal(pub.body.registrationState.code, 'sold_out');
  });

  test('closed registrations are refused', async () => {
    const other = await createPublishedEvent(agent, { name: 'Closing Soon' });
    await agent.post(`/api/events/${other._id}/status`).send({ action: 'close' });
    const res = await register(other, { email: 'late@test.dev' });
    assert.equal(res.status, 400);
  });

  test('registration window not yet open is refused', async () => {
    const future = await createPublishedEvent(agent, {
      name: 'Opens Later',
      registrationOpensAt: new Date(Date.now() + 5 * DAY).toISOString(),
    });
    const res = await register(future, { email: 'early@test.dev' });
    assert.equal(res.status, 400);
  });

  test('organizer sees participants, can search and export CSV', async () => {
    const list = await agent.get(`/api/events/${ev._id}/registrations?search=vip1`);
    assert.equal(list.status, 200);
    assert.equal(list.body.items.length, 1);

    const csv = await agent.get(`/api/events/${ev._id}/registrations/export`);
    assert.equal(csv.status, 200);
    assert.match(csv.headers['content-type'], /text\/csv/);
    assert.ok(csv.text.includes('vip1@test.dev'));
  });
});

describe('admin panel', () => {
  test('admin can deactivate an organization, which blocks its login', async () => {
    const victim = await signup(40);
    const me = await victim.get('/api/auth/me');

    const admin = request.agent(app);
    const login = await admin.post('/api/admin/login').send({ email: 'admin@eventora.dev', password: 'Admin@1234' });
    assert.equal(login.status, 200);

    const off = await admin.patch(`/api/admin/organizations/${me.body.organization._id}`).send({ isActive: false });
    assert.equal(off.status, 200);

    assert.equal((await victim.get('/api/auth/me')).status, 403);
  });

  test('organizer cookie does not grant admin access', async () => {
    const a = await signup(41);
    assert.equal((await a.get('/api/admin/overview')).status, 401);
  });
});
