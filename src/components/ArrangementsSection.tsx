import { useState } from 'react';
import { Check, Eye, Heart, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import type { ArrangementProduct } from '../data/catalog';
import { formatCurrency } from '../utils/storefrontLogic';
import { ResilientImage } from './ResilientImage';

interface ArrangementsSectionProps {
  products: ArrangementProduct[];
  favoriteIds: string[];
  basketCount: number;
  onToggleFavorite: (productId: string) => void;
  onQuickView: (product: ArrangementProduct) => void;
  onAddToBasket: (product: ArrangementProduct) => void;
  onOpenBasket: () => void;
  onOpenAdmin: () => void;
}

export function ArrangementsSection({
  products,
  favoriteIds,
  basketCount,
  onToggleFavorite,
  onQuickView,
  onAddToBasket,
  onOpenBasket,
  onOpenAdmin,
}: ArrangementsSectionProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleAdd = (product: ArrangementProduct) => {
    onAddToBasket(product);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === product.id ? null : current));
    }, 1400);
  };

  return (
    <section
      id="arrangements"
      aria-labelledby="arrangements-heading"
      className="bg-[#E5C9B5] pt-20 pb-20 sm:pt-24 sm:pb-24 lg:pt-36 lg:pb-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7D482B]">
            Curated Objects
          </p>
          <h2
            id="arrangements-heading"
            className="mt-3 font-serif text-3xl font-normal leading-tight text-[#211A17] text-balance sm:text-4xl lg:text-[2.75rem]"
          >
            A few studio favourites
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#544741]">
            Sculptural lighting, timber seating, and natural textiles selected for quiet rooms.
          </p>

          {/* Compact collection status, basket, and Studio Admin bar */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-[#211A17]">
            <span className="tabular-nums text-[#544741]" data-testid="saved-count">
              Saved ({favoriteIds.length})
            </span>
            <span aria-hidden="true" className="text-[#211A17]/30">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenBasket}
              data-testid="basket-trigger"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#211A17]/25 bg-[#FBF7F3] px-4 py-1.5 text-sm font-medium text-[#211A17] transition-colors duration-150 hover:bg-[#F2E6DD] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
            >
              <ShoppingBag className="h-4 w-4 text-[#7D482B]" aria-hidden="true" />
              <span>Basket ({basketCount})</span>
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              data-testid="admin-trigger"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#211A17]/25 bg-transparent px-4 py-1.5 text-sm font-medium text-[#211A17] transition-colors duration-150 hover:bg-[#FBF7F3]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#7D482B]" aria-hidden="true" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="mx-auto mt-12 max-w-md rounded-lg border border-[#211A17]/15 bg-[#FBF7F3] p-8 text-center">
            <p className="font-serif text-xl text-[#211A17]">Catalog currently empty</p>
            <p className="mt-2 text-sm text-[#544741]">
              Add new studio pieces or restore the default collection from Studio Admin.
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#B77E5C] px-5 py-2 text-sm font-medium text-[#211A17] hover:bg-[#A86F4D]"
            >
              Open Studio Admin
            </button>
          </div>
        ) : (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
          {products.map((product) => {
            const isFavorite = favoriteIds.includes(product.id);
            const justAdded = recentlyAddedId === product.id;

            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-[#211A17]/15 bg-[#FBF7F3] transition-shadow duration-200 hover:shadow-md"
              >
                {/* Portrait product image with favorite toggle */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E9D9CE]">
                  <ResilientImage
                    src={product.imageSrc}
                    alt={product.imageAlt}
                    fallbackTitle={product.name}
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(product.id)}
                    aria-pressed={isFavorite}
                    aria-label={
                      isFavorite
                        ? `Remove ${product.name} from favourites`
                        : `Save ${product.name} to favourites`
                    }
                    className={`absolute right-3 top-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17] ${
                      isFavorite
                        ? 'border-[#7D482B] bg-[#FBF7F3] text-[#7D482B]'
                        : 'border-[#211A17]/15 bg-[#FBF7F3]/92 text-[#211A17] hover:bg-[#FBF7F3]'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isFavorite ? 'fill-[#7D482B] text-[#7D482B]' : 'text-[#211A17]'}`}
                      aria-hidden="true"
                    />
                    <span>{isFavorite ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                {/* Product info & actions */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-serif text-[1.25rem] font-medium leading-snug text-[#211A17]">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#544741]">{product.subtitle}</p>
                    <p className="mt-2.5 text-[15px] font-medium tabular-nums text-[#211A17]">
                      {formatCurrency(product.price)}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onQuickView(product)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md border border-[#211A17]/25 bg-transparent px-3 py-2 text-xs font-medium text-[#211A17] transition-colors duration-150 hover:bg-[#F2E6DD] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Quick view</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAdd(product)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#B77E5C] px-3 py-2 text-xs font-medium text-[#211A17] transition-colors duration-150 hover:bg-[#A86F4D] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                    >
                      {justAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Added</span>
                        </>
                      ) : (
                        <span>Add to basket</span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
}
