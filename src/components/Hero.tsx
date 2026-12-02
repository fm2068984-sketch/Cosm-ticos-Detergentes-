import React from 'react';
import { ArrowDown, MessageCircle, Truck, ShieldCheck, CreditCard, Boxes } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { WHATSAPP_CHANNEL_URL } from '../data/products';
import { ASSET_IMAGES } from '../data/assets';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroProps {
  language: Language;
  onExploreCatalog: () => void;
  onOpenStockManager: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  language,
  onExploreCatalog,
  onOpenStockManager,
}) => {
  const t = translations[language];

  return (
    <section className="relative overflow-hidden bg-stone-900 text-white">
      {/* Background Ambience with bundled offline-cached hero image */}
      <div className="absolute inset-0 opacity-35 mix-blend-luminosity">
        <img
          src={ASSET_IMAGES.heroBanner}
          alt="Cosméticos & Detergentes GB"
          className="w-full h-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-950/85 to-stone-900/60" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Main Campaign Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="text-xs font-semibold tracking-widest text-emerald-400 uppercase">
              {t.brandName} · {t.heroBadge}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-white leading-tight text-balance">
              {t.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-stone-300 max-w-2xl font-normal leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-4">
              <button
                onClick={onExploreCatalog}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg shadow-sm transition-all text-sm sm:text-base cursor-pointer"
              >
                <span>{t.ctaOrder}</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold rounded-lg backdrop-blur-xs transition-all text-sm cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 text-emerald-400" />
                <span>{t.ctaChannel}</span>
              </a>

              <button
                onClick={onOpenStockManager}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 bg-stone-800 hover:bg-stone-700 text-stone-100 border border-stone-600 font-semibold rounded-lg transition-all text-sm cursor-pointer"
              >
                <Boxes className="w-4 h-4 text-emerald-400" />
                <span>{t.manageStockBtn}</span>
              </button>

              <PWAInstallButton language={language} variant="hero" />
            </div>

            {/* Regional Trust Elements */}
            <div className="pt-6 border-t border-stone-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-stone-400">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.trustDeliv}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.trustOriginal}</span>
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.trustPayment}</span>
              </div>
            </div>
          </div>

          {/* Campaign Visual Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-stone-800 bg-stone-900/80 shadow-2xl">
              <div className="aspect-4/3 w-full overflow-hidden bg-stone-800 relative">
                <img
                  src={ASSET_IMAGES.heroBanner}
                  alt="Cosméticos & Detergentes GB"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
                    {language === 'kri' ? 'Pakkoti di Destaqui' : 'Pack Destaque da Semana'}
                  </div>
                  <div className="text-lg font-serif font-bold text-white">
                    {language === 'kri'
                      ? 'Ditirjenti Líkuidu 1.5L + Mantega di Karité'
                      : 'Detergente Concentrado 1.5L + Karité Natural'}
                  </div>
                  <div className="text-xs text-stone-300 mt-1 flex items-center gap-2">
                    <span className="font-mono font-semibold text-emerald-400">7.500 FCFA</span>
                    <span aria-hidden="true">·</span>
                    <span>{language === 'kri' ? 'Funsiona sem internet · Stoki na Bissau' : 'Funciona offline · Estoque em Bissau'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
