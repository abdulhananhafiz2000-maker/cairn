import { useEffect, useRef } from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import type { BasketSummary } from '../utils/storefrontLogic';
import { formatCurrency } from '../utils/storefrontLogic';
import { ResilientImage } from './ResilientImage';

interface BasketDrawerProps {
  open: boolean;
  summary: BasketSummary;
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onSendSelectionAsInquiry: () => void;
}

export function BasketDrawer({
  open,
  summary,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onSendSelectionAsInquiry,
}: BasketDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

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

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#211A17]/40 backdrop-blur-[1px]"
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
        aria-labelledby="basket-drawer-title"
        className="flex h-full w-full max-w-md flex-col border-l border-[#211A17]/15 bg-[#FBF7F3] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#211A17]/12 px-6 py-5">
          <div>
            <h2
              id="basket-drawer-title"
              className="font-serif text-2xl font-medium text-[#211A17]"
            >
              Your Basket
            </h2>
            <p className="text-xs tabular-nums text-[#544741]">
              {summary.totalItems === 1
                ? '1 piece selected'
                : `${summary.totalItems} pieces selected`}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close basket"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#211A17]/15 bg-[#F2E6DD] text-[#211A17] transition-colors hover:bg-[#E9D9CE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {summary.lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-serif text-xl text-[#211A17]">Your basket is empty</p>
              <p className="mt-2 max-w-xs text-sm text-[#544741]">
                Explore our studio favourites to add lighting, oak seating, and woven rugs.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#B77E5C] px-5 py-2.5 text-sm font-medium text-[#211A17] hover:bg-[#A86F4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
              >
                Browse objects
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#211A17]/12">
              {summary.lines.map(({ product, quantity, lineTotal }) => (
                <li key={product.id} className="flex gap-4 py-4">
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-md border border-[#211A17]/12 bg-[#E9D9CE]">
                    <ResilientImage
                      src={product.imageSrc}
                      alt={product.imageAlt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg font-medium text-[#211A17]">
                          {product.name}
                        </h3>
                        <p className="text-xs text-[#544741]">{product.subtitle}</p>
                      </div>
                      <span className="text-sm font-medium tabular-nums text-[#211A17]">
                        {formatCurrency(lineTotal)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-[#211A17]/20 bg-[#F2E6DD]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center text-[#211A17] hover:bg-[#E9D9CE] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#211A17]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="px-2.5 text-xs font-medium tabular-nums text-[#211A17]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center text-[#211A17] hover:bg-[#E9D9CE] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#211A17]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${product.name} from basket`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded px-2 text-xs text-[#544741] hover:text-[#211A17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {summary.lines.length > 0 && (
          <div className="border-t border-[#211A17]/12 bg-[#F2E6DD] px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#544741]">Estimated subtotal</span>
              <span className="font-serif text-2xl font-medium tabular-nums text-[#211A17]">
                {formatCurrency(summary.subtotal)}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#544741]">
              Online checkout is not enabled on this preview site. You can copy these pieces into
              our studio inquiry form below.
            </p>
            <button
              type="button"
              onClick={onSendSelectionAsInquiry}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#B77E5C] px-5 py-2.5 text-sm font-medium text-[#211A17] transition-colors hover:bg-[#A86F4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
            >
              Inquire about these pieces
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
