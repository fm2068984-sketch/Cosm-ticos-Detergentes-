import React, { useState } from 'react';
import { X, Check, Star, MessageCircle, ShoppingBag, Truck, ShieldCheck } from 'lucide-react';
import { Product, Language } from '../types';
import { translations } from '../data/translations';
import { WHATSAPP_PHONE_NUMBER } from '../data/products';

interface ProductModalProps {
  product: Product | null;
  language: Language;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  isInCart: boolean;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  language,
  onClose,
  onAddToCart,
  isInCart,
}) => {
  if (!product) return null;

  const t = translations[language];
  const [quantity, setQuantity] = useState(1);

  const formatPrice = (price: number) => `${price.toLocaleString('pt-PT')} FCFA`;

  const total = product.priceXOF * quantity;
  const singleOrderMsg =
    language === 'kri'
      ? `Ola! Nô sta li na Guiné-Bissau i n'misti pidi es produtu:\n\n📦 *${product.name.kri}*\n- Kuantidadi: ${quantity}\n- Presu Unitáriu: ${formatPrice(product.priceXOF)}\n- Total: *${formatPrice(total)}*\n\nFavor konfirma disponibilidade i entrega na Bissau!`
      : `Olá! Estou na Guiné-Bissau e gostaria de encomendar este produto:\n\n📦 *${product.name.por}*\n- Quantidade: ${quantity}\n- Preço Unitário: ${formatPrice(product.priceXOF)}\n- Total: *${formatPrice(total)}*\n\nPor favor, confirmem a disponibilidade e o prazo de entrega!`;

  const singleOrderUrl = `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(singleOrderMsg)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-stone-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-stone-50">
          <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
            {product.categoryLabel[language]} · {product.volume}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-6">
          {/* Main Visual & Key Data */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            <div className="aspect-4/3 rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
              <img
                src={product.image}
                alt={product.name[language]}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center text-amber-500">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                </div>
                <span className="text-xs font-semibold text-stone-900 tabular-nums">
                  {product.rating.toFixed(1)} / 5.0
                </span>
                <span className="text-xs text-stone-400">({product.reviewsCount} {language === 'kri' ? 'opiniom' : 'avaliações'})</span>
                <span aria-hidden="true" className="text-stone-300">·</span>
                <span className={`text-xs font-semibold tabular-nums ${product.stockQty > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {product.stockQty > 0
                    ? `${t.inStock}: ${product.stockQty} ${t.unitsShort}`
                    : t.outOfStock}
                </span>
              </div>

              <h2 className="text-xl font-serif font-bold text-stone-900 leading-snug">
                {product.name[language]}
              </h2>

              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-bold font-mono text-emerald-800 tabular-nums">
                  {formatPrice(product.priceXOF)}
                </span>
                {product.originalPriceXOF && (
                  <span className="text-sm text-stone-400 line-through font-mono tabular-nums">
                    {formatPrice(product.originalPriceXOF)}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {product.description[language]}
              </p>

              {/* Quantity Stepper */}
              <div className="flex items-center gap-3 pt-2">
                <span className="text-xs font-medium text-stone-700">{t.quantity}:</span>
                <div className="flex items-center border border-stone-300 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 font-mono text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="space-y-3 pt-4 border-t border-stone-200">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wide">
              {t.benefits}
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {product.benefits[language].map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-stone-700">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* How to use */}
          <div className="space-y-2 pt-4 border-t border-stone-200">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wide">
              {t.howToUse}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed bg-stone-50 p-3 rounded-lg border border-stone-200">
              {product.howToUse[language]}
            </p>
          </div>

          {/* Ingredients */}
          {product.ingredients && (
            <div className="space-y-1 pt-2">
              <span className="text-xs font-bold text-stone-800">{t.ingredients}: </span>
              <span className="text-xs text-stone-500 italic">{product.ingredients}</span>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              onAddToCart(product, quantity);
              onClose();
            }}
            disabled={product.stockQty <= 0 || !product.inStock}
            className="flex-1 py-3 px-4 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {product.stockQty <= 0 || !product.inStock
                ? t.outOfStock
                : isInCart
                  ? t.addedToCart
                  : t.addToCart}
            </span>
          </button>

          <a
            href={singleOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.orderDirectWhatsApp}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
