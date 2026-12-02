import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { POPULAR_ARRANGEMENTS, type ArrangementProduct } from './src/data/catalog.ts';
import {
  constantTimeEqualText,
  isSafeImageSrc,
  signSessionToken,
  StudioFileStore,
  validateAdminCredentialInputs,
  verifyPassword,
  verifySessionToken,
} from './src/server/authAndStore.ts';
import {
  slugifyProductId,
  validateContactForm,
  validateProductForm,
  type StudioInquiry,
} from './src/utils/storefrontLogic.ts';

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET
  ? Buffer.from(process.env.ADMIN_SESSION_SECRET, 'utf8')
  : crypto.randomBytes(32);

const STORE_FILE = path.resolve(process.cwd(), '.data', 'studio-db.json');
const store = new StudioFileStore(STORE_FILE, POPULAR_ARRANGEMENTS);

// Simple in-memory login rate limiter (15 attempts per 15 min window per IP)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 15;

function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_LOGIN_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getEnvCredentials(): { username: string; password: string } | null {
  const username = (process.env.ADMIN_USERNAME || '').trim();
  const password = process.env.ADMIN_PASSWORD || '';
  if (username && password) {
    return { username, password };
  }
  return null;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice('Bearer '.length).trim() || null;
}

interface AuthenticatedRequest extends Request {
  adminUser?: string;
}

function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifySessionToken(token, SESSION_SECRET);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  req.adminUser = payload.u;
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public storefront endpoints
  app.get('/api/products', (_req, res) => {
    res.json({ products: store.getProducts() });
  });

  app.post('/api/inquiries', (req, res) => {
    const body = req.body ?? {};
    const values = {
      name: typeof body.name === 'string' ? body.name : '',
      email: typeof body.email === 'string' ? body.email : '',
      topic: typeof body.topic === 'string' ? body.topic : '',
      message: typeof body.message === 'string' ? body.message : '',
    };
    const errors = validateContactForm(values);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Please complete all required inquiry fields.', errors });
      return;
    }

    const inquiry: StudioInquiry = {
      id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name: values.name.trim(),
      email: values.email.trim(),
      topic: values.topic.trim(),
      message: values.message.trim(),
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'new',
    };

    store.addInquiry(inquiry);
    res.status(201).json({ ok: true, id: inquiry.id });
  });

  // Admin auth status (does not expose credentials)
  app.get('/api/admin/status', (req, res) => {
    const envCreds = getEnvCredentials();
    const claimed = store.getAdminAccount();
    const source = envCreds ? 'env' : claimed ? 'claimed' : 'unclaimed';
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token, SESSION_SECRET) : null;

    res.json({
      configured: source !== 'unclaimed',
      source,
      authenticated: Boolean(verified),
      username: verified?.u ?? null,
    });
  });

  // One-time first-run admin claim when env credentials are not yet configured
  app.post('/api/admin/bootstrap', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    if (getEnvCredentials() || store.getAdminAccount()) {
      res.status(409).json({ error: 'Admin credentials are already configured.' });
      return;
    }

    const body = req.body ?? {};
    const username = typeof body.username === 'string' ? body.username : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const validationError = validateAdminCredentialInputs(username, password);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }

    const account = store.claimAdminAccount(username, password);
    const token = signSessionToken(account.username, SESSION_SECRET);
    res.status(201).json({
      token,
      username: account.username,
    });
  });

  // Admin login verified on server
  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body ?? {};
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const envCreds = getEnvCredentials();
    if (envCreds) {
      const userMatches = constantTimeEqualText(username, envCreds.username);
      const passMatches = constantTimeEqualText(password, envCreds.password);
      if (!userMatches || !passMatches) {
        res.status(401).json({ error: 'Invalid username or password.' });
        return;
      }
      const token = signSessionToken(envCreds.username, SESSION_SECRET);
      res.json({ token, username: envCreds.username });
      return;
    }

    const claimed = store.getAdminAccount();
    if (!claimed) {
      res.status(409).json({ error: 'Studio Admin has not been set up yet.' });
      return;
    }

    const userMatches = constantTimeEqualText(username, claimed.username);
    const passMatches = verifyPassword(password, claimed.passwordHash);
    if (!userMatches || !passMatches) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const token = signSessionToken(claimed.username, SESSION_SECRET);
    res.json({ token, username: claimed.username });
  });

  // Protected Admin routes
  app.post('/api/admin/products', requireAdminAuth, (req, res) => {
    const body = req.body ?? {};
    const formValues = {
      name: typeof body.name === 'string' ? body.name : '',
      subtitle: typeof body.subtitle === 'string' ? body.subtitle : '',
      price: body.price !== undefined ? String(body.price) : '',
      dimensions: typeof body.dimensions === 'string' ? body.dimensions : '',
      materials: typeof body.materials === 'string' ? body.materials : '',
      description: typeof body.description === 'string' ? body.description : '',
      imageSrc: typeof body.imageSrc === 'string' ? body.imageSrc : '',
    };

    const errors = validateProductForm(formValues);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Invalid product fields.', errors });
      return;
    }
    if (!isSafeImageSrc(formValues.imageSrc)) {
      res.status(400).json({ error: 'Image URL must use a local studio asset or https://.' });
      return;
    }

    const existing = store.getProducts();
    const id = slugifyProductId(
      formValues.name,
      existing.map((p) => p.id)
    );

    const product: ArrangementProduct = {
      id,
      name: formValues.name.trim(),
      subtitle: formValues.subtitle.trim(),
      price: Math.round(Number(formValues.price)),
      dimensions: formValues.dimensions.trim(),
      materials: formValues.materials.trim(),
      description: formValues.description.trim(),
      imageSrc: formValues.imageSrc.trim(),
      imageAlt: `${formValues.name.trim()} — ${formValues.subtitle.trim()}`,
    };

    const products = store.upsertProduct(product);
    res.status(201).json({ product, products });
  });

  app.put('/api/admin/products/:id', requireAdminAuth, (req, res) => {
    const productId = req.params.id;
    const existing = store.getProducts().find((p) => p.id === productId);
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = req.body ?? {};
    const formValues = {
      name: typeof body.name === 'string' ? body.name : '',
      subtitle: typeof body.subtitle === 'string' ? body.subtitle : '',
      price: body.price !== undefined ? String(body.price) : '',
      dimensions: typeof body.dimensions === 'string' ? body.dimensions : '',
      materials: typeof body.materials === 'string' ? body.materials : '',
      description: typeof body.description === 'string' ? body.description : '',
      imageSrc: typeof body.imageSrc === 'string' ? body.imageSrc : '',
    };

    const errors = validateProductForm(formValues);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Invalid product fields.', errors });
      return;
    }
    if (!isSafeImageSrc(formValues.imageSrc)) {
      res.status(400).json({ error: 'Image URL must use a local studio asset or https://.' });
      return;
    }

    const updated: ArrangementProduct = {
      id: existing.id,
      name: formValues.name.trim(),
      subtitle: formValues.subtitle.trim(),
      price: Math.round(Number(formValues.price)),
      dimensions: formValues.dimensions.trim(),
      materials: formValues.materials.trim(),
      description: formValues.description.trim(),
      imageSrc: formValues.imageSrc.trim(),
      imageAlt: `${formValues.name.trim()} — ${formValues.subtitle.trim()}`,
    };

    const products = store.upsertProduct(updated);
    res.json({ product: updated, products });
  });

  app.delete('/api/admin/products/:id', requireAdminAuth, (req, res) => {
    const products = store.deleteProduct(req.params.id);
    res.json({ products });
  });

  app.post('/api/admin/products/reset', requireAdminAuth, (_req, res) => {
    const products = store.resetProducts();
    res.json({ products });
  });

  app.get('/api/admin/inquiries', requireAdminAuth, (_req, res) => {
    res.json({ inquiries: store.getInquiries() });
  });

  app.patch('/api/admin/inquiries/:id', requireAdminAuth, (req, res) => {
    const updated = store.toggleInquiryStatus(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ inquiry: updated, inquiries: store.getInquiries() });
  });

  app.delete('/api/admin/inquiries/:id', requireAdminAuth, (req, res) => {
    store.deleteInquiry(req.params.id);
    res.json({ inquiries: store.getInquiries() });
  });

  // Mount Vite middleware in dev, or static dist in production
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cairn & Linen server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
