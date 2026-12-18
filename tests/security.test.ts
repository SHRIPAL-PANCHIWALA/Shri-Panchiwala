import assert from 'node:assert/strict';
import test from 'node:test';
import { hostedPgConfig } from '../src/db/index.ts';
import { signOwnerSessionToken, verifyOwnerSessionToken } from '../src/lib/ownerAuth.ts';
import { getPrimaryOwnerEmail } from '../src/db/users.ts';

test('remote database URLs enforce certificate verification and retain CA paths', () => {
  const config = hostedPgConfig('postgres://localhost:password@db.example/test?sslmode=disable&ssl=false&sslrootcert=ca.pem');
  const params = new URL(config.connectionString).searchParams;
  assert.equal(params.get('sslmode'), 'verify-full');
  assert.equal(params.get('sslrootcert'), 'ca.pem');
  assert.equal(params.has('ssl'), false);
  assert.equal(hostedPgConfig('postgres://127.0.0.1/test').ssl, false);
});

test('owner tokens require a valid signature', () => {
  const email = getPrimaryOwnerEmail();
  const token = signOwnerSessionToken({ uid: 'test', email });
  assert.equal(verifyOwnerSessionToken(token).email, email);
  assert.throws(() => verifyOwnerSessionToken(token + 'abcd'));
});
