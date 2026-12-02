import React from 'react';
import { ShoppingBag, Eye, Star, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { Product, Language } from '../types';
import { translations } from '../data/translations';

interface ProductCardProps {
  product: Product;
  language: Language;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  isInCart: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  language,
  onAddToCart,
  onViewDetails,
  isInCart,
}) => {
  const t = translations[language];

  const formatPrice = (price: number) => {
    return `${price.toLocaleString('pt-PT')} FCFA`;
  };

  const isOutOfStock = !product.inStock || product.stockQty <= 0;
  const isLowStock = product.inStock && product.stockQty > 0 && product.stockQty <= 5;

  return (
    <article className="group bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Product Image Area */}
      <div
        className="relative aspect-4/3 w-full bg-stone-100 overflow-hidden cursor-pointer"
        onClick={() => onViewDetails(product)}
      >
        <img
          src={product.image}
          alt={product.name[language]}
          className={`w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
            isOutOfStock ? 'opacity-60 grayscale' : ''
          }`}
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Subtle single text tag if available */}
        {product.tag && (
          <div className="absolute top-3 left-3 bg-stone-900/90 text-stone-100 text-[11px] font-semibold px-2.5 py-1 rounded backdrop-blur-xs">
            {product.tag[language]}
          </div>
        )}

        {/* Quick View Button on Hover */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(product);
          }}
          className="absolute bottom-3 right-3 p-2 bg-white/90 hover:bg-white text-stone-800 rounded-lg shadow-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
          title={t.viewDetails}
          aria-label={t.viewDetails}
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Product Details Area */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1.5">
          {/* Unboxed Metadata: Category · Volume */}
          <div className="text-[12px] font-medium text-stone-500 tracking-wide uppercase flex items-center gap-1.5">
            <span>{product.categoryLabel[language]}</span>
            <span aria-hidden="true">·</span>
            <span>{product.volume}</span>
          </div>

          {/* Product Name */}
          <h3
            onClick={() => onViewDetails(product)}
            className="text-base font-semibold text-stone-900 leading-snug line-clamp-2 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            {product.name[language]}
          </h3>

          {/* Rating & Live Stock Line (unboxed text + icon) */}
          <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
            <div className="flex items-center gap-1.5 text-stone-600">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-stone-800 tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="text-stone-400">({product.reviewsCount})</span>
            </div>

            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                <XCircle className="w-3.5 h-3.5" />
                <span>{t.outOfStock}</span>
              </span>
            ) : isLowStock ? (
              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold tabular-nums">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{t.lowStock} ({product.stockQty} {t.unitsShort})</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.inStock} ({product.stockQty} {t.unitsShort})</span>
              </span>
            )}
          </div>
        </div>

        {/* Price & Primary CTA */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-bold font-mono text-stone-900 tabular-nums">
              {formatPrice(product.priceXOF)}
            </span>
            {product.originalPriceXOF && (
              <span className="text-xs text-stone-400 line-through tabular-nums font-mono">
                {formatPrice(product.originalPriceXOF)}
              </span>
            )}
          </div>

          <button
            onClick={() => !isOutOfStock && onAddToCart(product)}
            disabled={isOutOfStock}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              isOutOfStock
                ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                : isInCart
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 cursor-pointer'
                  : 'bg-stone-900 text-white hover:bg-stone-800 active:scale-95 cursor-pointer'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isOutOfStock ? t.outOfStock : isInCart ? t.addedToCart : t.addToCart}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
