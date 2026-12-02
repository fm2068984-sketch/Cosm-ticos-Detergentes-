import React from 'react';
import { ShoppingBag, MessageCircle } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { WHATSAPP_CHANNEL_URL } from '../data/products';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  cartCount,
  onOpenCart,
}) => {
  const t = translations[language];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#"
          className="text-lg sm:text-xl font-serif font-bold text-stone-900 tracking-tight whitespace-nowrap shrink-0 hover:text-emerald-800 transition-colors"
        >
          {t.brandName}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-600">
          <a
            href="#catalogo"
            className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4"
          >
            {t.catalogNav}
          </a>
          <a
            href="#canal-whatsapp"
            className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4"
          >
            {t.channelNav}
          </a>
          <a
            href="#agente-ia-vendas"
            className="text-emerald-700 font-semibold hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4"
          >
            {t.aiNav}
          </a>
          <a
            href="#dikas-limpisa"
            className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4"
          >
            {t.guideNav}
          </a>
          <a
            href="#entregas-zonas"
            className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4"
          >
            {t.zonesNav}
          </a>
        </nav>

        {/* Zone 3: Language Switch, Install PWA, Channel & Cart */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Language Switcher */}
          <div className="flex items-center bg-stone-100 p-1 rounded-lg border border-stone-200 text-xs font-semibold">
            <button
              onClick={() => onLanguageChange('kri')}
              className={`px-2 py-1 rounded-md transition-all whitespace-nowrap cursor-pointer ${
                language === 'kri'
                  ? 'bg-white text-emerald-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Kriol di Guiné-Bissau"
            >
              🇬🇼 Kriol
            </button>
            <button
              onClick={() => onLanguageChange('por')}
              className={`px-2 py-1 rounded-md transition-all whitespace-nowrap cursor-pointer ${
                language === 'por'
                  ? 'bg-white text-emerald-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Português da Guiné-Bissau"
            >
              PT
            </button>
          </div>

          <div className="hidden md:block">
            <PWAInstallButton language={language} variant="compact" />
          </div>

          {/* WhatsApp Channel Direct Link */}
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors whitespace-nowrap cursor-pointer"
            title="Canal WhatsApp Oficial"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span>{t.channelLink}</span>
          </a>

          {/* Primary Action Button: Cart Drawer Trigger */}
          <button
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-all shadow-xs active:scale-98 whitespace-nowrap cursor-pointer"
            aria-label={t.cartButton}
          >
            <ShoppingBag className="w-4 h-4 text-stone-200" />
            <span className="hidden sm:inline">{t.cartButton}</span>
            {cartCount > 0 && (
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold bg-emerald-500 text-stone-950 rounded-full tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
