import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { ArrangementProduct } from '../data/catalog.ts';
import type { StudioInquiry } from '../utils/storefrontLogic.ts';

export interface StoredAdminAccount {
  username: string;
  passwordHash: string;
  claimedAt: string;
}

export interface StudioDatabaseState {
  admin: StoredAdminAccount | null;
  products: ArrangementProduct[];
  inquiries: StudioInquiry[];
}

export interface SessionTokenPayload {
  u: string;
  exp: number;
}

const SCRYPT_KEYLEN = 64;
const TOKEN_TTL_MS = 1000 * 60 * 60 * 4; // 4 hours

export function constantTimeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const expected = Buffer.from(expectedHex, 'hex');
    const derived = crypto.scryptSync(password, salt, expected.length);
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function signSessionToken(
  username: string,
  secret: Buffer,
  ttlMs = TOKEN_TTL_MS
): string {
  const payload: SessionTokenPayload = {
    u: username,
    exp: Date.now() + ttlMs,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(
  token: string,
  secret: Buffer
): SessionTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  if (!constantTimeEqualText(providedSig, expectedSig)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionTokenPayload;
    if (!decoded || typeof decoded.u !== 'string' || typeof decoded.exp !== 'number') {
      return null;
    }
    if (Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateAdminCredentialInputs(
  username: string,
  password: string
): string | null {
  const cleanUser = username.trim();
  if (cleanUser.length < 3 || cleanUser.length > 64) {
    return 'Username must be between 3 and 64 characters.';
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(cleanUser)) {
    return 'Username may only contain letters, numbers, dots, underscores, or hyphens.';
  }
  if (password.length < 8 || password.length > 128) {
    return 'Password must be between 8 and 128 characters.';
  }
  return null;
}

export class StudioFileStore {
  private readonly filePath: string;
  private readonly defaultProducts: ArrangementProduct[];
  private state: StudioDatabaseState;

  constructor(filePath: string, defaultProducts: ArrangementProduct[]) {
    this.filePath = path.resolve(filePath);
    this.defaultProducts = defaultProducts.map((p) => ({ ...p }));
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): StudioDatabaseState {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<StudioDatabaseState>;
        return {
          admin: parsed.admin ?? null,
          products:
            Array.isArray(parsed.products) && parsed.products.length > 0
              ? parsed.products
              : this.defaultProducts.map((p) => ({ ...p })),
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        };
      }
    } catch {
      // Fall back cleanly if file is absent or unreadable
    }
    return {
      admin: null,
      products: this.defaultProducts.map((p) => ({ ...p })),
      inquiries: [],
    };
  }

  private persist(): void {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tempPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(this.state, null, 2), 'utf8');
    fs.renameSync(tempPath, this.filePath);
  }

  getAdminAccount(): StoredAdminAccount | null {
    return this.state.admin;
  }

  claimAdminAccount(username: string, password: string): StoredAdminAccount {
    if (this.state.admin) {
      throw new Error('Admin account has already been claimed.');
    }
    const account: StoredAdminAccount = {
      username: username.trim(),
      passwordHash: hashPassword(password),
      claimedAt: new Date().toISOString(),
    };
    this.state.admin = account;
    this.persist();
    return account;
  }

  getProducts(): ArrangementProduct[] {
    return this.state.products;
  }

  upsertProduct(product: ArrangementProduct): ArrangementProduct[] {
    const exists = this.state.products.some((p) => p.id === product.id);
    this.state.products = exists
      ? this.state.products.map((p) => (p.id === product.id ? product : p))
      : [...this.state.products, product];
    this.persist();
    return this.state.products;
  }

  deleteProduct(productId: string): ArrangementProduct[] {
    this.state.products = this.state.products.filter((p) => p.id !== productId);
    this.persist();
    return this.state.products;
  }

  resetProducts(): ArrangementProduct[] {
    this.state.products = this.defaultProducts.map((p) => ({ ...p }));
    this.persist();
    return this.state.products;
  }

  getInquiries(): StudioInquiry[] {
    return this.state.inquiries;
  }

  addInquiry(inquiry: StudioInquiry): StudioInquiry {
    this.state.inquiries = [inquiry, ...this.state.inquiries];
    this.persist();
    return inquiry;
  }

  toggleInquiryStatus(inquiryId: string): StudioInquiry | null {
    let updated: StudioInquiry | null = null;
    this.state.inquiries = this.state.inquiries.map((inq) => {
      if (inq.id !== inquiryId) return inq;
      updated = {
        ...inq,
        status: inq.status === 'reviewed' ? 'new' : 'reviewed',
      };
      return updated;
    });
    if (updated) {
      this.persist();
    }
    return updated;
  }

  deleteInquiry(inquiryId: string): boolean {
    const before = this.state.inquiries.length;
    this.state.inquiries = this.state.inquiries.filter((inq) => inq.id !== inquiryId);
    if (this.state.inquiries.length !== before) {
      this.persist();
      return true;
    }
    return false;
  }
}
