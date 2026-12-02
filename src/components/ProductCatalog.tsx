import React, { useState, useMemo } from 'react';
import { Search, X, Boxes, Plus } from 'lucide-react';
import { Product, ProductCategory, Language } from '../types';
import { translations } from '../data/translations';
import { ProductCard } from './ProductCard';

interface ProductCatalogProps {
  language: Language;
  products: Product[];
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onOpenStockManager: () => void;
  cartProductIds: Set<string>;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  language,
  products,
  onAddToCart,
  onViewDetails,
  onOpenStockManager,
  cartProductIds,
}) => {
  const t = translations[language];

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [onlyInStock, setOnlyInStock] = useState(false);

  const categories: { id: ProductCategory; label: string }[] = [
    { id: 'all', label: t.categoryAll },
    { id: 'detergentes', label: t.categoryDetergentes },
    { id: 'cosmeticos', label: t.categoryCosmeticos },
    { id: 'cabelo', label: t.categoryCabelo },
    { id: 'packs', label: t.categoryPacks },
  ];

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesCategory =
          selectedCategory === 'all' || product.category === selectedCategory;

        const matchesStock = !onlyInStock || (product.inStock && product.stockQty > 0);

        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          product.name.kri.toLowerCase().includes(q) ||
          product.name.por.toLowerCase().includes(q) ||
          product.description.kri.toLowerCase().includes(q) ||
          product.description.por.toLowerCase().includes(q);

        return matchesCategory && matchesStock && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.priceXOF - b.priceXOF;
        if (sortBy === 'price-desc') return b.priceXOF - a.priceXOF;
        // Put custom/newest products first or sort by rating
        if (a.isCustom && !b.isCustom) return -1;
        if (!a.isCustom && b.isCustom) return 1;
        return b.rating - a.rating;
      });
  }, [products, selectedCategory, searchQuery, sortBy, onlyInStock]);

  return (
    <section id="catalogo" className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
              {t.brandName} · {language === 'kri' ? 'KATALOGU & STOKI' : 'CATÁLOGO & ESTOQUE'}
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900 tracking-tight">
              {t.catalogTitle}
            </h2>
            <p className="text-sm text-stone-600 max-w-xl">
              {t.catalogSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search Box */}
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-9 pr-9 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-700"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Direct Stock & New Product Publisher Trigger */}
            <button
              onClick={onOpenStockManager}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{t.manageStockBtn}</span>
            </button>
          </div>
        </div>

        {/* Filter Bar & Sort Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone-100">
          {/* Segmented Category Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-stone-100 rounded-lg">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'bg-white text-stone-900 shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 text-stone-700 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="rounded border-stone-300 text-emerald-700 focus:ring-emerald-700"
              />
              <span>{language === 'kri' ? 'Só ku stoki' : 'Apenas em estoque'}</span>
            </label>

            <div className="flex items-center gap-2">
              <span className="text-stone-500 font-medium">{t.sortBy}:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'price-asc' | 'price-desc')}
                className="px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-md text-stone-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-700 cursor-pointer"
              >
                <option value="popular">{t.sortPopular}</option>
                <option value="price-asc">{t.sortPriceLow}</option>
                <option value="price-desc">{t.sortPriceHigh}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center space-y-3 bg-stone-50 rounded-2xl border border-stone-200">
            <Boxes className="w-10 h-10 text-stone-300 mx-auto" />
            <p className="text-stone-600 text-sm font-medium">{t.noProductsFound}</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setOnlyInStock(false);
              }}
              className="px-4 py-2 bg-stone-900 text-white rounded-lg text-xs font-semibold hover:bg-stone-800 cursor-pointer"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                language={language}
                onAddToCart={onAddToCart}
                onViewDetails={onViewDetails}
                isInCart={cartProductIds.has(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
