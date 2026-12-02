import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { POPULAR_ARRANGEMENTS } from '../data/catalog.ts';
import {
  constantTimeEqualText,
  hashPassword,
  isSafeImageSrc,
  signSessionToken,
  StudioFileStore,
  validateAdminCredentialInputs,
  verifyPassword,
  verifySessionToken,
} from './authAndStore.ts';

test('scrypt password hashing verifies matching password and rejects wrong password', () => {
  const hash = hashPassword('samplePass!2026');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('samplePass!2026', hash), true);
  assert.equal(verifyPassword('wrongPass!2026', hash), false);
  assert.equal(verifyPassword('samplePass!2026', 'malformed'), false);
});

test('constantTimeEqualText compares arbitrary length strings safely', () => {
  assert.equal(constantTimeEqualText('alpha', 'alpha'), true);
  assert.equal(constantTimeEqualText('alpha', 'beta-longer'), false);
});

test('HMAC session token signs, verifies, and rejects tampered or expired tokens', () => {
  const secret = crypto.randomBytes(32);
  const token = signSessionToken('studio-admin', secret, 60_000);
  const verified = verifySessionToken(token, secret);
  assert.equal(verified?.u, 'studio-admin');

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifySessionToken(tampered, secret), null);

  const expired = signSessionToken('studio-admin', secret, -1000);
  assert.equal(verifySessionToken(expired, secret), null);
});

test('isSafeImageSrc permits local studio assets and https while rejecting javascript/data URIs', () => {
  assert.equal(isSafeImageSrc('/src/assets/images/product_travertine_lamp_1796212019497.jpg'), true);
  assert.equal(isSafeImageSrc('https://example.com/lamp.jpg'), true);
  assert.equal(isSafeImageSrc('javascript:alert(1)'), false);
  assert.equal(isSafeImageSrc('data:text/html,<script>alert(1)</script>'), false);
});

test('validateAdminCredentialInputs enforces username and password lengths', () => {
  assert.ok(validateAdminCredentialInputs('ab', '12345678'));
  assert.ok(validateAdminCredentialInputs('valid_user', 'short'));
  assert.equal(validateAdminCredentialInputs('valid_user', 'validpass123'), null);
});

test('StudioFileStore enforces one-time admin claim and persists products/inquiries', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cairn-store-'));
  const dbFile = path.join(tmpDir, 'studio.json');

  try {
    const store = new StudioFileStore(dbFile, POPULAR_ARRANGEMENTS);
    assert.equal(store.getAdminAccount(), null);

    const claimed = store.claimAdminAccount('owner_demo', 'strongpass99');
    assert.equal(claimed.username, 'owner_demo');
    assert.equal(verifyPassword('strongpass99', claimed.passwordHash), true);
    assert.throws(() => store.claimAdminAccount('attacker', 'otherpass99'));

    const reloaded = new StudioFileStore(dbFile, POPULAR_ARRANGEMENTS);
    assert.equal(reloaded.getAdminAccount()?.username, 'owner_demo');
    assert.equal(reloaded.getProducts().length, POPULAR_ARRANGEMENTS.length);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
