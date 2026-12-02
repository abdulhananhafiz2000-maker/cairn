import { useEffect, useRef, useState } from 'react';
import { Check, Heart, X } from 'lucide-react';
import type { ArrangementProduct } from '../data/catalog';
import { formatCurrency } from '../utils/storefrontLogic';
import { ResilientImage } from './ResilientImage';

interface ProductQuickViewModalProps {
  product: ArrangementProduct | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToBasket: (product: ArrangementProduct) => void;
}

export function ProductQuickViewModal({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToBasket,
}: ProductQuickViewModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setAddedFeedback(false);
    if (!product) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) {
    return null;
  }

  const handleAdd = () => {
    onAddToBasket(product);
    setAddedFeedback(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#211A17]/45 p-4 backdrop-blur-[2px]"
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
        aria-labelledby="quick-view-title"
        className="relative w-full max-w-3xl overflow-hidden rounded-xl border border-[#211A17]/20 bg-[#FBF7F3] shadow-xl"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close product quick view"
          className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#211A17]/15 bg-[#FBF7F3] text-[#211A17] transition-colors hover:bg-[#E9D9CE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="aspect-[4/3] md:aspect-[3/4] md:col-span-6 bg-[#E9D9CE]">
            <ResilientImage
              src={product.imageSrc}
              alt={product.imageAlt}
              fallbackTitle={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
            <div className="pr-8">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#7D482B]">
                {product.subtitle}
              </p>
              <h3
                id="quick-view-title"
                className="mt-2 font-serif text-3xl font-normal text-[#211A17]"
              >
                {product.name}
              </h3>
              <p className="mt-2 text-lg font-medium tabular-nums text-[#211A17]">
                {formatCurrency(product.price)}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#544741]">
                {product.description}
              </p>

              <dl className="mt-5 space-y-2 border-t border-[#211A17]/12 pt-4 text-xs text-[#544741]">
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-[#211A17]">Dimensions</dt>
                  <dd className="text-right">{product.dimensions}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-[#211A17]">Materials</dt>
                  <dd className="text-right">{product.materials}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-7 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#B77E5C] px-5 py-2.5 text-sm font-medium text-[#211A17] transition-colors hover:bg-[#A86F4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Added to basket</span>
                    </>
                  ) : (
                    <span>Add to basket</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(product.id)}
                  aria-pressed={isFavorite}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17] ${
                    isFavorite
                      ? 'border-[#7D482B] bg-[#F2E6DD] text-[#7D482B]'
                      : 'border-[#211A17]/25 bg-transparent text-[#211A17] hover:bg-[#F2E6DD]'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isFavorite ? 'fill-[#7D482B]' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isFavorite ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <p className="text-xs text-[#544741]">
                Adding to your basket builds a local project list on this page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
