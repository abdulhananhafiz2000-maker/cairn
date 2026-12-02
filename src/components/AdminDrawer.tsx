import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  STUDIO_IMAGE_PRESETS,
  type ArrangementProduct,
} from '../data/catalog';
import {
  formatCurrency,
  slugifyProductId,
  validateProductForm,
  type ProductFormErrors,
  type ProductFormValues,
  type StudioInquiry,
} from '../utils/storefrontLogic';
import { ResilientImage } from './ResilientImage';

export interface AdminStatus {
  configured: boolean;
  source: 'env' | 'claimed' | 'unclaimed';
  authenticated: boolean;
  username: string | null;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AdminDrawerProps {
  open: boolean;
  products: ArrangementProduct[];
  inquiries: StudioInquiry[];
  authToken: string | null;
  adminUsername: string | null;
  adminStatus: AdminStatus | null;
  authLoading: boolean;
  authError: string | null;
  onClearAuthError: () => void;
  onBootstrapAdmin: (username: string, password: string) => Promise<ActionResult>;
  onLoginAdmin: (username: string, password: string) => Promise<ActionResult>;
  onLogoutAdmin: () => void;
  onClose: () => void;
  onSaveProduct: (product: ArrangementProduct, isEdit: boolean) => Promise<ActionResult>;
  onDeleteProduct: (productId: string) => Promise<ActionResult>;
  onResetCatalog: () => Promise<ActionResult>;
  onToggleInquiryStatus: (inquiryId: string) => Promise<void>;
  onDeleteInquiry: (inquiryId: string) => Promise<void>;
}

const EMPTY_FORM: ProductFormValues = {
  name: '',
  subtitle: '',
  price: '',
  dimensions: '',
  materials: '',
  description: '',
  imageSrc: STUDIO_IMAGE_PRESETS[0].src,
};

export function AdminDrawer({
  open,
  products,
  inquiries,
  authToken,
  adminUsername,
  adminStatus,
  authLoading,
  authError,
  onClearAuthError,
  onBootstrapAdmin,
  onLoginAdmin,
  onLogoutAdmin,
  onClose,
  onSaveProduct,
  onDeleteProduct,
  onResetCatalog,
  onToggleInquiryStatus,
  onDeleteInquiry,
}: AdminDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [activeTab, setActiveTab] = useState<'catalog' | 'inquiries'>('catalog');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formValues, setFormValues] = useState<ProductFormValues>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<ProductFormErrors>({});
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  // Auth form states (never prefilled with any hardcoded secret)
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [setupUsername, setSetupUsername] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [localAuthError, setLocalAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setLocalAuthError(null);
      setLoginPassword('');
      setSetupPassword('');
      setSetupConfirmPassword('');
      setShowPassword(false);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const isAuthenticated = Boolean(authToken);
  const isUnclaimed = adminStatus !== null && !adminStatus.configured;

  const startCreate = () => {
    setEditingId(null);
    setFormValues(EMPTY_FORM);
    setFormErrors({});
    setShowForm(true);
    setStatusNotice(null);
  };

  const startEdit = (product: ArrangementProduct) => {
    setEditingId(product.id);
    setFormValues({
      name: product.name,
      subtitle: product.subtitle,
      price: String(product.price),
      dimensions: product.dimensions,
      materials: product.materials,
      description: product.description,
      imageSrc: product.imageSrc,
    });
    setFormErrors({});
    setShowForm(true);
    setStatusNotice(null);
  };

  const handleSubmitProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateProductForm(formValues);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const id =
      editingId ??
      slugifyProductId(
        formValues.name,
        products.map((p) => p.id)
      );

    const nextProduct: ArrangementProduct = {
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

    setBusyAction(true);
    const result = await onSaveProduct(nextProduct, Boolean(editingId));
    setBusyAction(false);

    if (!result.ok) {
      setStatusNotice(result.error || 'Could not save studio object.');
      return;
    }

    setShowForm(false);
    setEditingId(null);
    setStatusNotice(
      editingId
        ? `Updated “${nextProduct.name}” (${formatCurrency(nextProduct.price)}).`
        : `Added “${nextProduct.name}” (${formatCurrency(nextProduct.price)}) to storefront.`
    );
  };

  const handleSubmitBootstrap = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalAuthError(null);
    onClearAuthError();

    const cleanUser = setupUsername.trim();
    if (cleanUser.length < 3 || cleanUser.length > 64) {
      setLocalAuthError('Username must be between 3 and 64 characters.');
      return;
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(cleanUser)) {
      setLocalAuthError('Username may only contain letters, numbers, dots, underscores, or hyphens.');
      return;
    }
    if (setupPassword.length < 8) {
      setLocalAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setLocalAuthError('Passwords do not match.');
      return;
    }

    const result = await onBootstrapAdmin(cleanUser, setupPassword);
    if (result.ok) {
      setSetupUsername('');
      setSetupPassword('');
      setSetupConfirmPassword('');
      setStatusNotice(null);
    }
  };

  const handleSubmitLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalAuthError(null);
    onClearAuthError();

    const cleanUser = loginUsername.trim();
    if (!cleanUser || !loginPassword) {
      setLocalAuthError('Enter both your username and password.');
      return;
    }

    const result = await onLoginAdmin(cleanUser, loginPassword);
    if (result.ok) {
      setLoginPassword('');
      setStatusNotice(null);
    }
  };

  const displayedAuthError = localAuthError || authError;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#211A17]/45 backdrop-blur-[1px]"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-drawer-title"
        className="flex h-full w-full max-w-xl flex-col border-l border-[#211A17]/15 bg-[#FBF7F3] shadow-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#211A17]/12 px-6 py-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#7D482B]">
              Storefront Manager
            </p>
            <h2
              id="admin-drawer-title"
              className="mt-1 font-serif text-2xl font-medium text-[#211A17]"
            >
              Studio Admin
            </h2>
            <p className="mt-1 text-xs text-[#544741]">
              {isAuthenticated
                ? `Signed in as ${adminUsername ?? 'admin'} · PKR prices sync with the studio server.`
                : 'Protected studio workspace for catalog pricing in PKR and design inquiries.'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setStatusNotice(null);
                  onLogoutAdmin();
                }}
                data-testid="admin-logout-button"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#211A17]/20 bg-transparent px-3 text-xs font-medium text-[#211A17] transition-colors hover:bg-[#F2E6DD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            )}
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close Studio Admin"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#211A17]/15 bg-[#F2E6DD] text-[#211A17] transition-colors hover:bg-[#E9D9CE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Locked State: First-Run Setup or Sign In */}
        {!isAuthenticated ? (
          <div className="flex-1 overflow-y-auto px-6 py-8">
            <div className="mx-auto max-w-md rounded-lg border border-[#211A17]/15 bg-[#F2E6DD]/60 p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-[#7D482B]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span className="text-[11px] font-medium uppercase tracking-[0.16em]">
                  {isUnclaimed ? 'First-Run Setup' : 'Admin Authentication'}
                </span>
              </div>

              {adminStatus === null && authLoading ? (
                <p className="mt-4 text-sm text-[#544741]">Checking studio admin status…</p>
              ) : isUnclaimed ? (
                <form
                  onSubmit={handleSubmitBootstrap}
                  noValidate
                  data-testid="admin-bootstrap-form"
                  className="mt-4 space-y-4"
                >
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-[#211A17]">
                      Create Studio Admin login
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#544741]">
                      Set your studio administrator username and password once to protect catalog
                      edits and customer inquiries. You can override this anytime via server
                      environment secrets.
                    </p>
                  </div>

                  {displayedAuthError && (
                    <p
                      role="alert"
                      className="rounded-md border border-[#7D482B]/40 bg-[#FBF7F3] px-3.5 py-2.5 text-xs font-medium text-[#7D482B]"
                    >
                      {displayedAuthError}
                    </p>
                  )}

                  <div>
                    <label
                      htmlFor="admin-setup-username"
                      className="block text-xs font-medium text-[#211A17]"
                    >
                      Admin username
                    </label>
                    <input
                      id="admin-setup-username"
                      type="text"
                      autoComplete="username"
                      value={setupUsername}
                      onChange={(e) => {
                        setSetupUsername(e.target.value);
                        if (localAuthError) setLocalAuthError(null);
                        if (authError) onClearAuthError();
                      }}
                      className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3.5 py-2.5 text-sm text-[#211A17]"
                      placeholder="Choose a username"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-setup-password"
                      className="block text-xs font-medium text-[#211A17]"
                    >
                      Password (minimum 8 characters)
                    </label>
                    <div className="relative mt-1">
                      <input
                        id="admin-setup-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={setupPassword}
                        onChange={(e) => {
                          setSetupPassword(e.target.value);
                          if (localAuthError) setLocalAuthError(null);
                          if (authError) onClearAuthError();
                        }}
                        className="block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3.5 py-2.5 pr-10 text-sm text-[#211A17]"
                        placeholder="Create a strong password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#544741] hover:text-[#211A17]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-setup-confirm"
                      className="block text-xs font-medium text-[#211A17]"
                    >
                      Confirm password
                    </label>
                    <input
                      id="admin-setup-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={setupConfirmPassword}
                      onChange={(e) => {
                        setSetupConfirmPassword(e.target.value);
                        if (localAuthError) setLocalAuthError(null);
                        if (authError) onClearAuthError();
                      }}
                      className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3.5 py-2.5 text-sm text-[#211A17]"
                      placeholder="Repeat password"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    data-testid="admin-bootstrap-submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#211A17] px-5 py-2.5 text-sm font-medium text-[#FBF7F3] transition-colors hover:bg-[#3A2E29] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    {authLoading ? 'Saving credentials…' : 'Set admin credentials'}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handleSubmitLogin}
                  noValidate
                  data-testid="admin-login-form"
                  className="mt-4 space-y-4"
                >
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-[#211A17]">
                      Sign in to Studio Admin
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#544741]">
                      Enter your studio administrator username and password to edit catalog objects,
                      PKR prices, and customer inquiries.
                    </p>
                  </div>

                  {displayedAuthError && (
                    <p
                      role="alert"
                      className="rounded-md border border-[#7D482B]/40 bg-[#FBF7F3] px-3.5 py-2.5 text-xs font-medium text-[#7D482B]"
                    >
                      {displayedAuthError}
                    </p>
                  )}

                  <div>
                    <label
                      htmlFor="admin-login-username"
                      className="block text-xs font-medium text-[#211A17]"
                    >
                      Username
                    </label>
                    <input
                      id="admin-login-username"
                      type="text"
                      autoComplete="username"
                      value={loginUsername}
                      onChange={(e) => {
                        setLoginUsername(e.target.value);
                        if (localAuthError) setLocalAuthError(null);
                        if (authError) onClearAuthError();
                      }}
                      className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3.5 py-2.5 text-sm text-[#211A17]"
                      placeholder="Enter username"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-login-password"
                      className="block text-xs font-medium text-[#211A17]"
                    >
                      Password
                    </label>
                    <div className="relative mt-1">
                      <input
                        id="admin-login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value);
                          if (localAuthError) setLocalAuthError(null);
                          if (authError) onClearAuthError();
                        }}
                        className="block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3.5 py-2.5 pr-10 text-sm text-[#211A17]"
                        placeholder="Enter password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#544741] hover:text-[#211A17]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    data-testid="admin-login-submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#211A17] px-5 py-2.5 text-sm font-medium text-[#FBF7F3] transition-colors hover:bg-[#3A2E29] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    {authLoading ? 'Signing in…' : 'Sign in'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Segmented tabs */}
            <div className="border-b border-[#211A17]/12 bg-[#F2E6DD]/70 px-6 py-3">
              <div className="inline-flex rounded-md border border-[#211A17]/15 bg-[#E9D9CE] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className={`min-h-[36px] rounded px-4 text-xs font-medium tabular-nums transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#211A17] ${
                    activeTab === 'catalog'
                      ? 'bg-[#FBF7F3] text-[#211A17] shadow-xs'
                      : 'text-[#544741] hover:text-[#211A17]'
                  }`}
                >
                  Catalog ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  className={`min-h-[36px] rounded px-4 text-xs font-medium tabular-nums transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#211A17] ${
                    activeTab === 'inquiries'
                      ? 'bg-[#FBF7F3] text-[#211A17] shadow-xs'
                      : 'text-[#544741] hover:text-[#211A17]'
                  }`}
                >
                  Inquiries ({inquiries.length})
                </button>
              </div>
            </div>

            {/* Authenticated Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {activeTab === 'catalog' ? (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={startCreate}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#B77E5C] px-4 py-2 text-xs font-medium text-[#211A17] transition-colors hover:bg-[#A86F4D] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add new object</span>
                    </button>

                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={async () => {
                        setBusyAction(true);
                        const res = await onResetCatalog();
                        setBusyAction(false);
                        setShowForm(false);
                        setEditingId(null);
                        setStatusNotice(
                          res.ok
                            ? 'Restored default studio catalog in PKR.'
                            : res.error || 'Could not reset catalog.'
                        );
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#211A17]/20 bg-transparent px-3.5 py-2 text-xs font-medium text-[#544741] transition-colors hover:bg-[#F2E6DD] hover:text-[#211A17] disabled:opacity-60 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset defaults</span>
                    </button>
                  </div>

                  {statusNotice && (
                    <p
                      role="status"
                      className="rounded-md border border-[#7D482B]/25 bg-[#F2E6DD] px-4 py-2.5 text-xs font-medium text-[#211A17]"
                    >
                      {statusNotice}
                    </p>
                  )}

                  {showForm && (
                    <form
                      onSubmit={handleSubmitProduct}
                      noValidate
                      className="space-y-4 rounded-lg border border-[#211A17]/15 bg-[#F2E6DD]/60 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif text-xl font-medium text-[#211A17]">
                          {editingId ? 'Edit studio object' : 'Add studio object'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setShowForm(false);
                            setEditingId(null);
                          }}
                          className="text-xs font-medium text-[#544741] underline underline-offset-4 hover:text-[#211A17]"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="admin-name" className="block text-xs font-medium text-[#211A17]">
                            Object name
                          </label>
                          <input
                            id="admin-name"
                            type="text"
                            value={formValues.name}
                            onChange={(e) => {
                              setFormValues({ ...formValues, name: e.target.value });
                              if (formErrors.name) setFormErrors({ ...formErrors, name: undefined });
                            }}
                            className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3 py-2 text-sm text-[#211A17]"
                            placeholder="Travertine Side Table"
                          />
                          {formErrors.name && (
                            <p className="mt-1 text-xs font-medium text-[#7D482B]">{formErrors.name}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="admin-price" className="block text-xs font-medium text-[#211A17]">
                            Price (PKR)
                          </label>
                          <input
                            id="admin-price"
                            type="number"
                            min={1}
                            step={100}
                            value={formValues.price}
                            onChange={(e) => {
                              setFormValues({ ...formValues, price: e.target.value });
                              if (formErrors.price) setFormErrors({ ...formErrors, price: undefined });
                            }}
                            className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3 py-2 text-sm tabular-nums text-[#211A17]"
                            placeholder="34500"
                          />
                          {formErrors.price && (
                            <p className="mt-1 text-xs font-medium text-[#7D482B]">{formErrors.price}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="admin-subtitle" className="block text-xs font-medium text-[#211A17]">
                          Short subtitle
                        </label>
                        <input
                          id="admin-subtitle"
                          type="text"
                          value={formValues.subtitle}
                          onChange={(e) => {
                            setFormValues({ ...formValues, subtitle: e.target.value });
                            if (formErrors.subtitle) setFormErrors({ ...formErrors, subtitle: undefined });
                          }}
                          className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3 py-2 text-sm text-[#211A17]"
                          placeholder="Honed stone & linen shade"
                        />
                        {formErrors.subtitle && (
                          <p className="mt-1 text-xs font-medium text-[#7D482B]">{formErrors.subtitle}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="admin-dimensions" className="block text-xs font-medium text-[#211A17]">
                            Dimensions
                          </label>
                          <input
                            id="admin-dimensions"
                            type="text"
                            value={formValues.dimensions}
                            onChange={(e) => {
                              setFormValues({ ...formValues, dimensions: e.target.value });
                              if (formErrors.dimensions) setFormErrors({ ...formErrors, dimensions: undefined });
                            }}
                            className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3 py-2 text-sm text-[#211A17]"
                            placeholder="45 × 45 × 42 cm"
                          />
                          {formErrors.dimensions && (
                            <p className="mt-1 text-xs font-medium text-[#7D482B]">{formErrors.dimensions}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="admin-materials" className="block text-xs font-medium text-[#211A17]">
                            Materials
                          </label>
                          <input
                            id="admin-materials"
                            type="text"
                            value={formValues.materials}
                            onChange={(e) => {
                              setFormValues({ ...formValues, materials: e.target.value });
                              if (formErrors.materials) setFormErrors({ ...formErrors, materials: undefined });
                            }}
                            className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3 py-2 text-sm text-[#211A17]"
                            placeholder="Honed travertine, white oak"
                          />
                          {formErrors.materials && (
                            <p className="mt-1 text-xs font-medium text-[#7D482B]">{formErrors.materials}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="admin-image" className="block text-xs font-medium text-[#211A17]">
                          Studio photograph
                        </label>
                        <select
                          id="admin-image"
                          value={formValues.imageSrc}
                          onChange={(e) => {
                            setFormValues({ ...formValues, imageSrc: e.target.value });
                            if (formErrors.imageSrc) setFormErrors({ ...formErrors, imageSrc: undefined });
                          }}
                          className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3 py-2 text-sm text-[#211A17]"
                        >
                          {STUDIO_IMAGE_PRESETS.map((preset) => (
                            <option key={preset.src} value={preset.src}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="admin-description" className="block text-xs font-medium text-[#211A17]">
                          Description
                        </label>
                        <textarea
                          id="admin-description"
                          rows={3}
                          value={formValues.description}
                          onChange={(e) => {
                            setFormValues({ ...formValues, description: e.target.value });
                            if (formErrors.description) setFormErrors({ ...formErrors, description: undefined });
                          }}
                          className="mt-1 block w-full rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3 py-2 text-sm text-[#211A17]"
                          placeholder="Brief editorial notes about form, finish, and placement..."
                        />
                        {formErrors.description && (
                          <p className="mt-1 text-xs font-medium text-[#7D482B]">{formErrors.description}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={busyAction}
                        className="inline-flex min-h-[42px] w-full items-center justify-center rounded-md bg-[#211A17] px-5 py-2 text-sm font-medium text-[#FBF7F3] transition-colors hover:bg-[#3A2E29] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                      >
                        {busyAction ? 'Saving…' : editingId ? 'Save changes' : 'Add to catalog'}
                      </button>
                    </form>
                  )}

                  {products.length === 0 ? (
                    <div className="rounded-lg border border-[#211A17]/15 bg-[#F2E6DD]/50 p-6 text-center">
                      <p className="font-serif text-xl text-[#211A17]">No objects in catalog</p>
                      <p className="mt-1 text-xs text-[#544741]">
                        Add a new object above or restore the default studio collection.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#211A17]/12 rounded-lg border border-[#211A17]/15 bg-[#FBF7F3]">
                      {products.map((product) => (
                        <li key={product.id} className="flex items-center gap-4 p-4">
                          <div className="h-16 w-14 shrink-0 overflow-hidden rounded border border-[#211A17]/12 bg-[#E9D9CE]">
                            <ResilientImage
                              src={product.imageSrc}
                              alt={product.imageAlt}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-serif text-lg font-medium text-[#211A17]">
                              {product.name}
                            </p>
                            <p className="truncate text-xs text-[#544741]">{product.subtitle}</p>
                            <p className="mt-0.5 text-xs font-medium tabular-nums text-[#7D482B]">
                              {formatCurrency(product.price)}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEdit(product)}
                              aria-label={`Edit ${product.name}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#211A17]/20 bg-[#F2E6DD] text-[#211A17] transition-colors hover:bg-[#E9D9CE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={async () => {
                                setBusyAction(true);
                                const res = await onDeleteProduct(product.id);
                                setBusyAction(false);
                                setStatusNotice(
                                  res.ok
                                    ? `Removed “${product.name}” from catalog.`
                                    : res.error || 'Could not remove object.'
                                );
                              }}
                              aria-label={`Delete ${product.name}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#211A17]/20 bg-transparent text-[#544741] transition-colors hover:bg-[#F2E6DD] hover:text-[#211A17] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.length === 0 ? (
                    <div className="rounded-lg border border-[#211A17]/15 bg-[#F2E6DD]/50 p-8 text-center">
                      <p className="font-serif text-xl text-[#211A17]">No studio inquiries yet</p>
                      <p className="mt-2 text-xs leading-relaxed text-[#544741]">
                        Notes submitted through the &ldquo;Talk to our team&rdquo; project brief form
                        appear here for review.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {inquiries.map((inquiry) => (
                        <li
                          key={inquiry.id}
                          className="rounded-lg border border-[#211A17]/15 bg-[#F2E6DD]/55 p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-serif text-lg font-medium text-[#211A17]">
                                {inquiry.name}
                              </p>
                              <p className="text-xs text-[#544741]">
                                {inquiry.email} · {inquiry.topic}
                              </p>
                            </div>
                            <span className="text-xs font-medium text-[#7D482B]">
                              {inquiry.status === 'reviewed' ? 'Reviewed' : 'New'}
                            </span>
                          </div>
                          <p className="mt-3 text-sm leading-relaxed text-[#211A17]/90">
                            {inquiry.message}
                          </p>
                          <div className="mt-4 flex items-center justify-between border-t border-[#211A17]/10 pt-3">
                            <span className="text-[11px] tabular-nums text-[#544741]">
                              {inquiry.createdAt}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void onToggleInquiryStatus(inquiry.id)}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#211A17]/20 bg-[#FBF7F3] px-3 text-xs font-medium text-[#211A17] hover:bg-[#E9D9CE]"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {inquiry.status === 'reviewed' ? 'Mark new' : 'Mark reviewed'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void onDeleteInquiry(inquiry.id)}
                                aria-label={`Remove inquiry from ${inquiry.name}`}
                                className="inline-flex min-h-[34px] items-center rounded-md px-2.5 text-xs text-[#544741] hover:text-[#211A17]"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
