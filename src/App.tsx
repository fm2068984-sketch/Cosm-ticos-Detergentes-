import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { WhatsAppChannelBanner } from './components/WhatsAppChannelBanner';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CleaningBeautyGuide } from './components/CleaningBeautyGuide';
import { AiSalesMarketingHub } from './components/AiSalesMarketingHub';
import { DeliveryZonesSection } from './components/DeliveryZonesSection';
import { TestimonialsAndFooter } from './components/TestimonialsAndFooter';
import { StockAndCatalogManager } from './components/StockAndCatalogManager';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Language, Product, CartItem, WhatsAppChannelPost, WhatsAppGroupConfig } from './types';
import { MessageCircle, ArrowUp } from 'lucide-react';
import {
  PRODUCTS,
  CHANNEL_POSTS,
  WHATSAPP_CHANNEL_URL,
  WHATSAPP_PHONE_NUMBER,
} from './data/products';

const PRODUCTS_STORAGE_KEY = 'cdgb_products_v1';
const POSTS_STORAGE_KEY = 'cdgb_channel_posts_v1';
const GROUP_STORAGE_KEY = 'cdgb_whatsapp_group_v1';

const DEFAULT_GROUP_CONFIG: WhatsAppGroupConfig = {
  name: 'Grupo VIP Cosméticos & Detergentes GB',
  inviteUrl: '',
};

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('bijagos_lang');
    return (saved === 'por' ? 'por' : 'kri') as Language;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Ensure built-in products keep fresh bundled image URLs & stockQty
          const defaultMap = new Map(PRODUCTS.map((p) => [p.id, p]));
          return parsed.map((p) => {
            const def = defaultMap.get(p.id);
            return {
              ...p,
              image: def ? def.image : p.image,
              stockQty: typeof p.stockQty === 'number' ? p.stockQty : def?.stockQty ?? 15,
            };
          });
        }
      }
    } catch {
      // Fallback to default catalog
    }
    return PRODUCTS;
  });

  const [channelPosts, setChannelPosts] = useState<WhatsAppChannelPost[]>(() => {
    try {
      const saved = localStorage.getItem(POSTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WhatsAppChannelPost[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to default posts
    }
    return CHANNEL_POSTS;
  });

  const [groupConfig, setGroupConfig] = useState<WhatsAppGroupConfig>(() => {
    try {
      const saved = localStorage.getItem(GROUP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WhatsAppGroupConfig;
        if (parsed && typeof parsed.name === 'string') {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return DEFAULT_GROUP_CONFIG;
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('bijagos_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isStockManagerOpen, setIsStockManagerOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const showToast = (msg: string, duration = 3000) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), duration);
  };

  // Sync language with localStorage
  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('bijagos_lang', lang);
  };

  // Persist products offline in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota issues
    }
  }, [products]);

  // Persist channel posts offline in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(channelPosts));
    } catch {
      // Ignore storage quota issues
    }
  }, [channelPosts]);

  // Sync cart with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('bijagos_cart', JSON.stringify(cartItems));
    } catch {
      // localStorage fallback
    }
  }, [cartItems]);

  // Track scroll position for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartProductIds = new Set(cartItems.map((item) => item.product.id));

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (product.stockQty <= 0 || !product.inStock) return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });

    const msg =
      language === 'kri'
        ? `"${product.name.kri}" metedu na karrinhu!`
        : `"${product.name.por}" adicionado ao carrinho!`;
    showToast(msg);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Stock & Catalog Management Handlers
  const handleAddProduct = (
    newProduct: Product,
    alsoPublishPost: boolean,
    customPost?: WhatsAppChannelPost
  ) => {
    setProducts((prev) => [newProduct, ...prev]);
    if (alsoPublishPost && customPost) {
      setChannelPosts((prev) => [customPost, ...prev]);
    }
    showToast(
      language === 'kri'
        ? `"${newProduct.name.kri}" guardadu na katalogu (offline)!`
        : `"${newProduct.name.por}" guardado no catálogo!`
    );
  };

  const handleUpdateStock = (productId: string, newQty: number, newPrice?: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          stockQty: newQty,
          inStock: newQty > 0,
          priceXOF: typeof newPrice === 'number' ? newPrice : p.priceXOF,
        };
      })
    );
    // Keep selected modal product in sync
    setSelectedProduct((prev) =>
      prev && prev.id === productId
        ? {
            ...prev,
            stockQty: newQty,
            inStock: newQty > 0,
            priceXOF: typeof newPrice === 'number' ? newPrice : prev.priceXOF,
          }
        : prev
    );
  };

  const handleDeleteCustomProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
    showToast(language === 'kri' ? 'Produtu tiradu di katalogu.' : 'Produto removido do catálogo.');
  };

  const handleResetDefaults = () => {
    setProducts(PRODUCTS);
    setChannelPosts(CHANNEL_POSTS);
    showToast(
      language === 'kri'
        ? 'Katalogu restauradu pa padrão!'
        : 'Catálogo e transmissões restaurados!'
    );
  };

  const handlePublishChannelPost = (post: WhatsAppChannelPost) => {
    setChannelPosts((prev) => [post, ...prev]);
    showToast(
      language === 'kri'
        ? 'Aviso di stoki publicadu na Transmisons di Kanaal!'
        : 'Atualização de estoque publicada nas Transmissões do Canal!'
    );
  };

  const handleSaveGroupConfig = (nextConfig: WhatsAppGroupConfig) => {
    setGroupConfig(nextConfig);
    try {
      localStorage.setItem(GROUP_STORAGE_KEY, JSON.stringify(nextConfig));
    } catch {
      // Ignore storage quota issues
    }
    showToast(
      language === 'kri'
        ? 'Link di Grupo WhatsApp guardadu i ligadu ku Ajenti IA!'
        : 'Grupo do WhatsApp guardado e ligado ao Agente de Vendas IA!'
    );
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-emerald-600 selection:text-white flex flex-col">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-stone-900/95 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg border border-stone-800 animate-in fade-in slide-in-from-bottom-2 duration-200 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>{notification}</span>
        </div>
      )}

      {/* Offline Status Indicator */}
      <OfflineIndicator language={language} />

      {/* Top Bar Contract (3 zones) */}
      <Header
        language={language}
        onLanguageChange={handleLanguageChange}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <Hero
          language={language}
          onExploreCatalog={() => {
            const el = document.getElementById('catalogo');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenStockManager={() => setIsStockManagerOpen(true)}
        />

        {/* WhatsApp Channel Integration Showcase */}
        <WhatsAppChannelBanner
          language={language}
          channelPosts={channelPosts}
          onOpenStockManager={() => setIsStockManagerOpen(true)}
        />

        {/* Product Catalog */}
        <ProductCatalog
          language={language}
          products={products}
          onAddToCart={(p) => handleAddToCart(p, 1)}
          onViewDetails={(p) => setSelectedProduct(p)}
          onOpenStockManager={() => setIsStockManagerOpen(true)}
          cartProductIds={cartProductIds}
        />

        {/* AI Sales & WhatsApp Group/Channel Marketing Agent */}
        <AiSalesMarketingHub
          language={language}
          products={products}
          groupConfig={groupConfig}
          onSaveGroupConfig={handleSaveGroupConfig}
          onAddToCart={(p, qty = 1) => handleAddToCart(p, qty)}
          onPublishChannelPost={handlePublishChannelPost}
        />

        {/* Practical Cleaning & Beauty Advice with Product Pairing */}
        <CleaningBeautyGuide
          language={language}
          products={products}
          onAddToCart={(p) => handleAddToCart(p, 1)}
        />

        {/* Delivery Zones in Guinea-Bissau */}
        <DeliveryZonesSection language={language} />

        {/* Testimonials & Footer */}
        <TestimonialsAndFooter language={language} />
      </main>

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        language={language}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        isInCart={selectedProduct ? cartProductIds.has(selectedProduct.id) : false}
      />

      {/* Cart & WhatsApp Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        language={language}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Stock & New Product Publisher Modal (Offline-ready) */}
      <StockAndCatalogManager
        isOpen={isStockManagerOpen}
        onClose={() => setIsStockManagerOpen(false)}
        language={language}
        products={products}
        onAddProduct={handleAddProduct}
        onUpdateStock={handleUpdateStock}
        onDeleteCustomProduct={handleDeleteCustomProduct}
        onResetDefaults={handleResetDefaults}
        onPublishChannelPost={handlePublishChannelPost}
      />

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-2.5 items-end">
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="p-2.5 bg-white text-stone-700 hover:text-stone-900 rounded-full shadow-md border border-stone-200 transition-all hover:-translate-y-0.5 cursor-pointer"
            aria-label="Voltar ao Topo"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}

        {/* Direct WhatsApp Customer Service Line */}
        <a
          href={`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
            language === 'kri'
              ? 'Ola! N misti atendmentu pa Cosméticos & Detergentes GB.'
              : 'Olá! Gostaria de atendimento sobre produtos da Cosméticos & Detergentes GB.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 px-3.5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-full shadow-lg border border-stone-700 transition-all hover:scale-102 cursor-pointer text-xs"
          title="Atendimento WhatsApp: 955 519 558"
        >
          <MessageCircle className="w-4 h-4 text-emerald-400" />
          <span className="whitespace-nowrap">
            {language === 'kri' ? 'Atendimentu: 955 519 558' : 'Atendimento: 955 519 558'}
          </span>
        </a>

        {/* Floating WhatsApp Channel & Order Hub */}
        <a
          href={WHATSAPP_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            navigator.clipboard.writeText(WHATSAPP_CHANNEL_URL);
            showToast(
              language === 'kri'
                ? 'Link di Kanaal kopiadu! Se ka abri, kola no WhatsApp.'
                : 'Link do Canal copiado! Se não abriu, cole no seu WhatsApp.',
              4000
            );
          }}
          className="group flex items-center gap-2.5 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-full shadow-lg transition-all hover:scale-102 hover:shadow-xl cursor-pointer"
          title="Canal WhatsApp Oficial (0029Vb7tU7l3QxRuOJ6MqV0y)"
        >
          <MessageCircle className="w-5 h-5 fill-white text-white" />
          <span className="text-xs sm:text-sm whitespace-nowrap">
            {language === 'kri' ? 'Kanaal WhatsApp' : 'Canal WhatsApp'}
          </span>
        </a>
      </div>
    </div>
  );
}
