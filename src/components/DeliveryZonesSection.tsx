import React from 'react';
import { MapPin, Clock, Truck, ShieldCheck, PhoneCall, MessageCircle } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { DELIVERY_ZONES, WHATSAPP_CHANNEL_URL, WHATSAPP_PHONE_NUMBER } from '../data/products';

interface DeliveryZonesSectionProps {
  language: Language;
}

export const DeliveryZonesSection: React.FC<DeliveryZonesSectionProps> = ({ language }) => {
  const t = translations[language];

  return (
    <section id="entregas-zonas" className="py-16 sm:py-20 bg-stone-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
            {language === 'kri' ? 'LOGÍSTIKA NA GUINÉ-BISSAU' : 'COBERTURA TERRITORIAL'}
          </div>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold tracking-tight text-white">
            {t.deliveryTitle}
          </h2>
          <p className="text-sm sm:text-base text-stone-300">
            {t.deliverySubtitle}
          </p>
        </div>

        {/* Delivery Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DELIVERY_ZONES.map((zone) => (
            <div
              key={zone.id}
              className="bg-stone-800/80 rounded-xl border border-stone-700/80 p-5 space-y-4 hover:border-emerald-500/60 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="p-2 bg-stone-700/80 rounded-lg text-emerald-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
                  {zone.feeXOF.toLocaleString('pt-PT')} FCFA
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-white leading-snug">
                  {zone.name}
                </h3>
                <div className="flex items-center gap-2 text-xs text-stone-400">
                  <Clock className="w-3.5 h-3.5 text-stone-500" />
                  <span>{zone.estimatedTime[language]}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-700/60 text-xs text-stone-300">
                {zone.id.startsWith('bissau')
                  ? (language === 'kri'
                      ? 'Entrega rápida na bu mô ku estafeta lokal.'
                      : 'Entrega porta a porta com estafeta próprio em Bissau.')
                  : (language === 'kri'
                      ? 'Despatxadu na parajen regular di Toca-Toca ou barku pa Bijagós.'
                      : 'Expedição fiável nas estações regulares e transporte marítimo para Bijagós.')}
              </div>
            </div>
          ))}

          {/* Special Pickup Box */}
          <div className="bg-emerald-950/40 rounded-xl border border-emerald-700/50 p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-emerald-900/60 rounded-lg text-emerald-300">
                  <Truck className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-emerald-300 bg-emerald-900/80 px-2 py-0.5 rounded">
                  {language === 'kri' ? 'GRÁTIS' : 'GRATUITO'}
                </span>
              </div>
              <h3 className="text-base font-bold text-white">
                {language === 'kri' ? 'Leba na Armazém (Bandim)' : 'Levantamento no Armazém (Bandim)'}
              </h3>
              <p className="text-xs text-stone-300 leading-relaxed">
                {language === 'kri'
                  ? 'Si bu misti poupa kustu di entrega, bu pode pasa leba diretamente na nô armazém perto di Morkadu di Bandim.'
                  : 'Pode levantar diretamente o seu pedido sem custos de envio no nosso posto comercial junto ao Mercado de Bandim.'}
              </p>
            </div>

            <a
              href={`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
                language === 'kri'
                  ? 'Ola! N misti sabe lokalizason serta di armazem na Bandim pa leba nha pedidu.'
                  : 'Olá! Gostaria de saber a morada exata do entreposto em Bandim para levantamento de encomenda.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{language === 'kri' ? 'Pidi Lokalizaçon na WhatsApp' : 'Pedir Localização no WhatsApp'}</span>
            </a>
          </div>
        </div>

        {/* Payment Methods Banner */}
        <div className="pt-8 border-t border-stone-800 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-stone-400">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              {language === 'kri'
                ? 'Pagamentus 100% siguru: Orange Money, MTN Mobile Money, Dinheru na Mõ ou BAO.'
                : 'Pagamento 100% seguro: Orange Money Guiné-Bissau, MTN Mobile Money, Dinheiro na Entrega ou Transferência Bancária.'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-bold text-stone-300">Orange Money 🇬🇼</span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-stone-300">MTN MoMo 🇬🇼</span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-stone-300">Dinheiro</span>
          </div>
        </div>
      </div>
    </section>
  );
};
