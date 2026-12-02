import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  POPULAR_ARRANGEMENTS,
  type ArrangementProduct,
  type ServiceOffering,
} from './data/catalog';
import {
  addItemToBasket,
  removeBasketItem,
  summarizeBasket,
  toggleFavoriteId,
  updateBasketItemQuantity,
  type BasketItem,
  type ContactFormValues,
  type StudioInquiry,
} from './utils/storefrontLogic';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { StorySection } from './components/StorySection';
import { ArrangementsSection } from './components/ArrangementsSection';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { BasketDrawer } from './components/BasketDrawer';
import { SupportSection } from './components/SupportSection';
import { Footer } from './components/Footer';
import { AdminDrawer, type ActionResult, type AdminStatus } from './components/AdminDrawer';

async function readJsonSafe<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export default function App() {
  const [products, setProducts] = useState<ArrangementProduct[]>(POPULAR_ARRANGEMENTS);
  const [inquiries, setInquiries] = useState<StudioInquiry[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<ArrangementProduct | null>(null);
  const [basketOpen, setBasketOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('admin') === '1';
  });

  // Admin auth state strictly kept in React memory (never persisted to browser storage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [contactFormOpen, setContactFormOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState('Room styling & curation');
  const [contactNote, setContactNote] = useState('');

  // Load persisted catalog from server on mount
  useEffect(() => {
    let cancelled = false;
    fetch('/api/products')
      .then((res) => (res.ok ? readJsonSafe<{ products: ArrangementProduct[] }>(res) : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // Keep bundled catalog fallback when offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuthExpired = useCallback(() => {
    setAdminToken(null);
    setAdminUsername(null);
    setInquiries([]);
    setAuthError('Your studio session expired. Please sign in again.');
  }, []);

  const fetchAdminStatus = useCallback(async (tokenOverride?: string | null) => {
    setAuthLoading(true);
    try {
      const headers: HeadersInit = tokenOverride
        ? { Authorization: `Bearer ${tokenOverride}` }
        : {};
      const res = await fetch('/api/admin/status', { headers });
      const data = await readJsonSafe<AdminStatus>(res);
      if (res.ok && data) {
        setAdminStatus(data);
        if (tokenOverride && !data.authenticated) {
          setAdminToken(null);
          setAdminUsername(null);
          setInquiries([]);
        }
      }
    } catch {
      // Leave status null if network unreachable
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const fetchAdminInquiries = useCallback(
    async (token: string) => {
      try {
        const res = await fetch('/api/admin/inquiries', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          handleAuthExpired();
          return;
        }
        const data = await readJsonSafe<{ inquiries: StudioInquiry[] }>(res);
        if (res.ok && data && Array.isArray(data.inquiries)) {
          setInquiries(data.inquiries);
        }
      } catch {
        // Ignore transient network errors
      }
    },
    [handleAuthExpired]
  );

  // Sync admin status & inquiries when Studio Admin opens
  useEffect(() => {
    if (!adminOpen) return;
    void fetchAdminStatus(adminToken);
    if (adminToken) {
      void fetchAdminInquiries(adminToken);
    }
  }, [adminOpen, adminToken, fetchAdminStatus, fetchAdminInquiries]);

  const basketSummary = useMemo(
    () => summarizeBasket(basket, products),
    [basket, products]
  );

  const handleToggleFavorite = useCallback((productId: string) => {
    setFavoriteIds((prev) => toggleFavoriteId(prev, productId));
  }, []);

  const handleAddToBasket = useCallback((product: ArrangementProduct) => {
    setBasket((prev) => addItemToBasket(prev, product.id, 1));
  }, []);

  const handleUpdateBasketQuantity = useCallback((productId: string, delta: number) => {
    setBasket((prev) => updateBasketItemQuantity(prev, productId, delta));
  }, []);

  const handleRemoveBasketItem = useCallback((productId: string) => {
    setBasket((prev) => removeBasketItem(prev, productId));
  }, []);

  const openContactWithTopic = useCallback((topic = 'Room styling & curation', note = '') => {
    setContactTopic(topic);
    if (note) {
      setContactNote(note);
    }
    setContactFormOpen(true);
  }, []);

  const handleSelectService = useCallback(
    (offering: ServiceOffering) => {
      if (offering.targetSection === '#contact') {
        openContactWithTopic(offering.inquiryTopic);
      }
    },
    [openContactWithTopic]
  );

  const handleSendSelectionAsInquiry = useCallback(() => {
    const summaryText = basketSummary.lines
      .map((line) => `${line.quantity}x ${line.product.name}`)
      .join(', ');
    setBasketOpen(false);
    openContactWithTopic(
      'Lighting & object sourcing',
      summaryText
        ? `Interested in these pieces: ${summaryText}.`
        : ''
    );
    const contactSection = document.getElementById('contact');
    contactSection?.scrollIntoView({ behavior: 'smooth' });
  }, [basketSummary.lines, openContactWithTopic]);

  const handleBootstrapAdmin = useCallback(
    async (username: string, password: string): Promise<ActionResult> => {
      setAuthLoading(true);
      setAuthError(null);
      try {
        const res = await fetch('/api/admin/bootstrap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });
        const data = await readJsonSafe<{ token?: string; username?: string; error?: string }>(res);
        if (!res.ok || !data?.token) {
          const message = data?.error || 'Could not set Studio Admin credentials.';
          setAuthError(message);
          void fetchAdminStatus(null);
          return { ok: false, error: message };
        }
        setAdminToken(data.token);
        setAdminUsername(data.username ?? username);
        setAdminStatus({
          configured: true,
          source: 'claimed',
          authenticated: true,
          username: data.username ?? username,
        });
        await fetchAdminInquiries(data.token);
        return { ok: true };
      } catch {
        const message = 'Could not reach the studio server.';
        setAuthError(message);
        return { ok: false, error: message };
      } finally {
        setAuthLoading(false);
      }
    },
    [fetchAdminInquiries, fetchAdminStatus]
  );

  const handleLoginAdmin = useCallback(
    async (username: string, password: string): Promise<ActionResult> => {
      setAuthLoading(true);
      setAuthError(null);
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });
        const data = await readJsonSafe<{ token?: string; username?: string; error?: string }>(res);
        if (!res.ok || !data?.token) {
          const message = data?.error || 'Invalid username or password.';
          setAuthError(message);
          return { ok: false, error: message };
        }
        setAdminToken(data.token);
        setAdminUsername(data.username ?? username);
        setAdminStatus((prev) => ({
          configured: true,
          source: prev?.source ?? 'claimed',
          authenticated: true,
          username: data.username ?? username,
        }));
        await fetchAdminInquiries(data.token);
        return { ok: true };
      } catch {
        const message = 'Could not reach the studio server.';
        setAuthError(message);
        return { ok: false, error: message };
      } finally {
        setAuthLoading(false);
      }
    },
    [fetchAdminInquiries]
  );

  const handleLogoutAdmin = useCallback(() => {
    setAdminToken(null);
    setAdminUsername(null);
    setInquiries([]);
    setAuthError(null);
    void fetchAdminStatus(null);
  }, [fetchAdminStatus]);

  const handleSaveProduct = useCallback(
    async (nextProduct: ArrangementProduct, isEdit: boolean): Promise<ActionResult> => {
      if (!adminToken) {
        return { ok: false, error: 'Please sign in first.' };
      }
      try {
        const endpoint = isEdit
          ? `/api/admin/products/${encodeURIComponent(nextProduct.id)}`
          : '/api/admin/products';
        const res = await fetch(endpoint, {
          method: isEdit ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(nextProduct),
        });
        if (res.status === 401) {
          handleAuthExpired();
          return { ok: false, error: 'Session expired. Please sign in again.' };
        }
        const data = await readJsonSafe<{
          product?: ArrangementProduct;
          products?: ArrangementProduct[];
          error?: string;
        }>(res);
        if (!res.ok || !data?.products) {
          return { ok: false, error: data?.error || 'Could not save studio object.' };
        }
        setProducts(data.products);
        if (data.product) {
          setQuickViewProduct((current) =>
            current && current.id === data.product!.id ? data.product! : current
          );
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while saving object.' };
      }
    },
    [adminToken, handleAuthExpired]
  );

  const handleDeleteProduct = useCallback(
    async (productId: string): Promise<ActionResult> => {
      if (!adminToken) {
        return { ok: false, error: 'Please sign in first.' };
      }
      try {
        const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (res.status === 401) {
          handleAuthExpired();
          return { ok: false, error: 'Session expired. Please sign in again.' };
        }
        const data = await readJsonSafe<{ products?: ArrangementProduct[]; error?: string }>(res);
        if (!res.ok || !data?.products) {
          return { ok: false, error: data?.error || 'Could not delete object.' };
        }
        setProducts(data.products);
        setFavoriteIds((prev) => prev.filter((id) => id !== productId));
        setBasket((prev) => prev.filter((item) => item.productId !== productId));
        setQuickViewProduct((current) =>
          current && current.id === productId ? null : current
        );
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while removing object.' };
      }
    },
    [adminToken, handleAuthExpired]
  );

  const handleResetCatalog = useCallback(async (): Promise<ActionResult> => {
    if (!adminToken) {
      return { ok: false, error: 'Please sign in first.' };
    }
    try {
      const res = await fetch('/api/admin/products/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        handleAuthExpired();
        return { ok: false, error: 'Session expired. Please sign in again.' };
      }
      const data = await readJsonSafe<{ products?: ArrangementProduct[]; error?: string }>(res);
      if (!res.ok || !data?.products) {
        return { ok: false, error: data?.error || 'Could not reset catalog.' };
      }
      setProducts(data.products);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while resetting catalog.' };
    }
  }, [adminToken, handleAuthExpired]);

  const handleRecordInquiry = useCallback(
    async (values: ContactFormValues): Promise<ActionResult> => {
      try {
        const res = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        const data = await readJsonSafe<{ ok?: boolean; error?: string }>(res);
        if (!res.ok) {
          return { ok: false, error: data?.error || 'Could not send project brief.' };
        }
        if (adminToken) {
          void fetchAdminInquiries(adminToken);
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while submitting project brief.' };
      }
    },
    [adminToken, fetchAdminInquiries]
  );

  const handleToggleInquiryStatus = useCallback(
    async (inquiryId: string) => {
      if (!adminToken) return;
      try {
        const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(inquiryId)}`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (res.status === 401) {
          handleAuthExpired();
          return;
        }
        const data = await readJsonSafe<{ inquiries?: StudioInquiry[] }>(res);
        if (res.ok && data?.inquiries) {
          setInquiries(data.inquiries);
        }
      } catch {
        // Ignore transient network error
      }
    },
    [adminToken, handleAuthExpired]
  );

  const handleDeleteInquiry = useCallback(
    async (inquiryId: string) => {
      if (!adminToken) return;
      try {
        const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(inquiryId)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (res.status === 401) {
          handleAuthExpired();
          return;
        }
        const data = await readJsonSafe<{ inquiries?: StudioInquiry[] }>(res);
        if (res.ok && data?.inquiries) {
          setInquiries(data.inquiries);
        }
      } catch {
        // Ignore transient network error
      }
    },
    [adminToken, handleAuthExpired]
  );

  return (
    <div className="min-h-screen bg-[#F2E6DD] text-[#211A17]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#211A17] focus:px-4 focus:py-2 focus:text-sm focus:text-[#FBF7F3]"
      >
        Skip to content
      </a>

      <Header />

      <main id="main-content">
        <Hero onRequestCustom={() => openContactWithTopic('Room styling & curation')} />

        <ServicesSection onSelectService={handleSelectService} />

        <StorySection onCreateCustomClick={() => openContactWithTopic('Full-room interior design')} />

        <ArrangementsSection
          products={products}
          favoriteIds={favoriteIds}
          basketCount={basketSummary.totalItems}
          onToggleFavorite={handleToggleFavorite}
          onQuickView={setQuickViewProduct}
          onAddToBasket={handleAddToBasket}
          onOpenBasket={() => setBasketOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <SupportSection
          formOpen={contactFormOpen}
          initialTopic={contactTopic}
          initialNote={contactNote}
          onOpenForm={() => setContactFormOpen(true)}
          onRecordInquiry={handleRecordInquiry}
        />
      </main>

      <Footer
        onOpenContactForm={(topic) => openContactWithTopic(topic || 'Room styling & curation')}
        onOpenBasket={() => setBasketOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <ProductQuickViewModal
        product={quickViewProduct}
        isFavorite={quickViewProduct ? favoriteIds.includes(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onToggleFavorite={handleToggleFavorite}
        onAddToBasket={handleAddToBasket}
      />

      <BasketDrawer
        open={basketOpen}
        summary={basketSummary}
        onClose={() => setBasketOpen(false)}
        onUpdateQuantity={handleUpdateBasketQuantity}
        onRemoveItem={handleRemoveBasketItem}
        onSendSelectionAsInquiry={handleSendSelectionAsInquiry}
      />

      <AdminDrawer
        open={adminOpen}
        products={products}
        inquiries={inquiries}
        authToken={adminToken}
        adminUsername={adminUsername}
        adminStatus={adminStatus}
        authLoading={authLoading}
        authError={authError}
        onClearAuthError={() => setAuthError(null)}
        onBootstrapAdmin={handleBootstrapAdmin}
        onLoginAdmin={handleLoginAdmin}
        onLogoutAdmin={handleLogoutAdmin}
        onClose={() => setAdminOpen(false)}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetCatalog={handleResetCatalog}
        onToggleInquiryStatus={handleToggleInquiryStatus}
        onDeleteInquiry={handleDeleteInquiry}
      />
    </div>
  );
}
