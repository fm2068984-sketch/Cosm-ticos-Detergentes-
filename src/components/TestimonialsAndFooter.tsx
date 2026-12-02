import React from 'react';
import { Star, MessageCircle, ExternalLink, Heart, Clock, Phone, MapPin } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { TESTIMONIALS, WHATSAPP_CHANNEL_URL, WHATSAPP_PHONE_NUMBER, WHATSAPP_DISPLAY_PHONE } from '../data/products';

interface TestimonialsAndFooterProps {
  language: Language;
}

export const TestimonialsAndFooter: React.FC<TestimonialsAndFooterProps> = ({ language }) => {
  const t = translations[language];

  return (
    <div>
      {/* Testimonials Section */}
      <section className="py-16 sm:py-20 bg-stone-50 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
              {language === 'kri' ? 'KLIENTIS SATISFEITU' : 'CONFIANÇA & QUALIDADE'}
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900 tracking-tight">
              {t.testimonialsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-stone-200 p-6 flex flex-col justify-between shadow-xs hover:border-emerald-300 transition-colors"
              >
                <div className="space-y-3">
                  {/* Rating Stars */}
                  <div className="flex items-center text-amber-500 gap-0.5">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed italic">
                    "{item.comment[language]}"
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-stone-900">{item.name}</h4>
                    <span className="text-stone-500">{item.location}</span>
                  </div>
                  <span className="text-emerald-800 font-medium bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                    {item.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-950 text-white pt-16 pb-12 border-t border-stone-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1: Brand & Slogan */}
            <div className="space-y-4">
              <span className="text-xl font-serif font-bold text-white tracking-tight">
                {t.brandName}
              </span>
              <p className="text-xs text-stone-400 leading-relaxed">
                {language === 'kri'
                  ? 'Nô plataforma ofisial di produtus di limpisa di kaza ku cosmétikus di bilesa na Guiné-Bissau. Konetadu ku canal di WhatsApp pa fasilita bu vida.'
                  : 'A plataforma oficial de distribuição de cosméticos certificados e detergentes de alto rendimento na Guiné-Bissau. Integrada ao canal de novidades no WhatsApp.'}
              </p>
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Bissau, Guiné-Bissau 🇬🇼</span>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-stone-200 uppercase tracking-wider">
                {language === 'kri' ? 'Navegaçon Rápida' : 'Navegação'}
              </h4>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <a href="#catalogo" className="hover:text-white transition-colors">
                    {t.catalogNav}
                  </a>
                </li>
                <li>
                  <a href="#canal-whatsapp" className="hover:text-white transition-colors">
                    {t.channelNav}
                  </a>
                </li>
                <li>
                  <a href="#dikas-limpisa" className="hover:text-white transition-colors">
                    {t.guideNav}
                  </a>
                </li>
                <li>
                  <a href="#entregas-zonas" className="hover:text-white transition-colors">
                    {t.zonesNav}
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact & Business Hours */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-stone-200 uppercase tracking-wider">
                {language === 'kri' ? 'Atendimentu & Horáriu' : 'Atendimento & Horário'}
              </h4>
              <div className="space-y-2 text-xs text-stone-400">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{t.workingHours}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <a
                    href={`https://wa.me/${WHATSAPP_PHONE_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    WhatsApp Atendimento: <span className="font-semibold text-stone-200">{WHATSAPP_DISPLAY_PHONE}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Column 4: Official WhatsApp Channel Invite */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-stone-200 uppercase tracking-wider">
                {t.footerChannelInvite}
              </h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                {t.footerChannelDesc}
              </p>
              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.channelJoinBtn}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="pt-8 border-t border-stone-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
            <div>
              © {new Date().getFullYear()} {t.brandName}. {t.footerRights}
            </div>
            <div className="flex items-center gap-3">
              <span>Língua Crioula & Portuguesa 🇬🇼</span>
              <span aria-hidden="true">·</span>
              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline"
              >
                whatsapp.com/channel/0029Vb7tU7l3QxRuOJ6MqV0y
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
