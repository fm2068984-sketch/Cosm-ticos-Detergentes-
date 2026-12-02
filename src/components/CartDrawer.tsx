import React, { useState } from 'react';
import { X, Trash2, MessageCircle, Copy, Check, ShoppingBag, Truck, CreditCard, ArrowRight } from 'lucide-react';
import { CartItem, Language } from '../types';
import { translations } from '../data/translations';
import { DELIVERY_ZONES, WHATSAPP_PHONE_NUMBER, WHATSAPP_CHANNEL_URL } from '../data/products';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  language: Language;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  language,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  if (!isOpen) return null;

  const t = translations[language];

  // Customer form state
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState(DELIVERY_ZONES[0].id);
  const [specificAddress, setSpecificAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'orange' | 'mtn' | 'bank'>('orange');
  const [clientNotes, setClientNotes] = useState('');
  const [copied, setCopied] = useState(false);

  const formatPrice = (price: number) => `${price.toLocaleString('pt-PT')} FCFA`;

  // Calculations
  const subtotalXOF = items.reduce(
    (sum, item) => sum + item.product.priceXOF * item.quantity,
    0
  );

  const selectedZone = DELIVERY_ZONES.find((z) => z.id === selectedZoneId) || DELIVERY_ZONES[0];
  const isFreeDelivery = subtotalXOF >= 20000 && selectedZone.id.startsWith('bissau');
  const deliveryFee = isFreeDelivery ? 0 : selectedZone.feeXOF;
  const totalXOF = subtotalXOF + deliveryFee;

  // Build formatted WhatsApp message
  const generateWhatsAppMessage = () => {
    const paymentLabels = {
      cash: language === 'kri' ? 'Dinheru na Mõ na Entrega' : 'Dinheiro na Entrega (Cash)',
      orange: 'Orange Money Guiné-Bissau',
      mtn: 'MTN Mobile Money Guiné-Bissau',
      bank: 'Transferência / Depósito Bancário',
    };

    let msg = '';
    if (language === 'kri') {
      msg = `*NOBU PEDIDU - COSMÉTICOS & DETERGENTES GB*\n`;
      msg += `--------------------------------------\n`;
      msg += `👤 *Klienti:* ${clientName || 'Klienti di Bissau'}\n`;
      msg += `📞 *Telefoni:* ${clientPhone || 'A fornecer'}\n`;
      msg += `📍 *Lokal / Bairru:* ${selectedZone.name}\n`;
      if (specificAddress) msg += `🏠 *Referensia:* ${specificAddress}\n`;
      msg += `💳 *Pagamentu:* ${paymentLabels[paymentMethod]}\n`;
      msg += `--------------------------------------\n`;
      msg += `*ITENS DI PEDIDU:*\n`;
      items.forEach((item, idx) => {
        msg += `${idx + 1}. *${item.product.name.kri}*\n`;
        msg += `   ${item.quantity}x ${formatPrice(item.product.priceXOF)} = *${formatPrice(item.product.priceXOF * item.quantity)}*\n`;
      });
      msg += `--------------------------------------\n`;
      msg += `*Soma di Produtus:* ${formatPrice(subtotalXOF)}\n`;
      msg += `*Entrega:* ${isFreeDelivery ? 'GRÁTIS (Promoçon)' : formatPrice(deliveryFee)}\n`;
      msg += `*TOTAL GERAL:* *${formatPrice(totalXOF)}*\n`;
      if (clientNotes) msg += `\n📝 *Nota:* ${clientNotes}\n`;
      msg += `\nFavor di konfirma pedidu i óra di entrega! Nô ta sigui tanbe o canal do WhatsApp.`;
    } else {
      msg = `*NOVO PEDIDO - COSMÉTICOS & DETERGENTES GB*\n`;
      msg += `--------------------------------------\n`;
      msg += `👤 *Cliente:* ${clientName || 'Cliente em Bissau'}\n`;
      msg += `📞 *Contacto:* ${clientPhone || 'A fornecer'}\n`;
      msg += `📍 *Zona de Entrega:* ${selectedZone.name}\n`;
      if (specificAddress) msg += `🏠 *Ponto de Referência:* ${specificAddress}\n`;
      msg += `💳 *Método de Pagamento:* ${paymentLabels[paymentMethod]}\n`;
      msg += `--------------------------------------\n`;
      msg += `*PRODUTOS ENCOMENDADOS:*\n`;
      items.forEach((item, idx) => {
        msg += `${idx + 1}. *${item.product.name.por}*\n`;
        msg += `   ${item.quantity}x ${formatPrice(item.product.priceXOF)} = *${formatPrice(item.product.priceXOF * item.quantity)}*\n`;
      });
      msg += `--------------------------------------\n`;
      msg += `*Subtotal:* ${formatPrice(subtotalXOF)}\n`;
      msg += `*Taxa de Entrega:* ${isFreeDelivery ? 'GRATUITA (Promoção)' : formatPrice(deliveryFee)}\n`;
      msg += `*TOTAL DO PEDIDO:* *${formatPrice(totalXOF)}*\n`;
      if (clientNotes) msg += `\n📝 *Observações:* ${clientNotes}\n`;
      msg += `\nAguardamos confirmação para despacho e entrega. Obrigado!`;
    }

    return msg;
  };

  const whatsappOrderUrl = `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
    generateWhatsAppMessage()
  )}`;

  const handleCopyMessage = () => {
    const message = generateWhatsAppMessage();
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-xl h-full flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200 border-l border-stone-200">
        {/* Top Header */}
        <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg font-serif font-bold text-stone-900">
              {t.cartTitle} ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
            aria-label="Fechar Carrinho"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Contents */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto" />
              <h3 className="text-base font-bold text-stone-800">{t.emptyCartTitle}</h3>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">{t.emptyCartText}</p>
            </div>
          ) : (
            <>
              {/* Product List */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name[language]}
                      className="w-16 h-16 object-cover rounded-lg bg-white shrink-0 border border-stone-200"
                      referrerPolicy="no-referrer"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] text-stone-500 uppercase font-medium">
                        {item.product.categoryLabel[language]}
                      </div>
                      <h4 className="text-xs sm:text-sm font-semibold text-stone-900 truncate">
                        {item.product.name[language]}
                      </h4>
                      <div className="text-xs font-mono font-bold text-emerald-800 tabular-nums">
                        {formatPrice(item.product.priceXOF)}
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center border border-stone-300 rounded-md bg-white">
                      <button
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                        className="px-2 py-0.5 text-xs text-stone-700 hover:bg-stone-100 font-bold"
                      >
                        -
                      </button>
                      <span className="px-2 py-0.5 text-xs font-mono tabular-nums font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                        className="px-2 py-0.5 text-xs text-stone-700 hover:bg-stone-100 font-bold"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.product.id)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors"
                      title="Remover"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="flex justify-end">
                  <button
                    onClick={onClearCart}
                    className="text-xs text-stone-400 hover:text-stone-700 underline"
                  >
                    {language === 'kri' ? 'Limpa tudu karrinhu' : 'Limpar carrinho'}
                  </button>
                </div>
              </div>

              {/* Delivery & Checkout Information Form */}
              <div className="pt-4 border-t border-stone-200 space-y-4">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-700" />
                  <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wide">
                    {t.customerInfoTitle}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      {t.clientName}
                    </label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={language === 'kri' ? 'Ex: Mariama Silva' : 'Ex: Bacar Baldé'}
                      className="w-full text-xs px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      {t.clientPhone}
                    </label>
                    <input
                      type="text"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="Ex: 955 / 966..."
                      className="w-full text-xs px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    {t.selectZone}
                  </label>
                  <select
                    value={selectedZoneId}
                    onChange={(e) => setSelectedZoneId(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  >
                    {DELIVERY_ZONES.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.name} (+{formatPrice(zone.feeXOF)} · {zone.estimatedTime[language]})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    {t.specificAddress}
                  </label>
                  <input
                    type="text"
                    value={specificAddress}
                    onChange={(e) => setSpecificAddress(e.target.value)}
                    placeholder={language === 'kri' ? 'Perto di Morkadu di Bandim...' : 'Próximo ao Hospital Simão Mendes...'}
                    className="w-full text-xs px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>

                {/* Payment Method Selector */}
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1.5">
                    {t.paymentMethod}
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('orange')}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        paymentMethod === 'orange'
                          ? 'border-orange-500 bg-orange-50 font-bold text-orange-950 ring-1 ring-orange-500'
                          : 'border-stone-200 bg-stone-50 text-stone-700'
                      }`}
                    >
                      <div className="font-semibold">Orange Money 🇬🇼</div>
                      <div className="text-[10px] text-stone-500">Pagamento Móvel</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('mtn')}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        paymentMethod === 'mtn'
                          ? 'border-yellow-500 bg-yellow-50 font-bold text-yellow-950 ring-1 ring-yellow-500'
                          : 'border-stone-200 bg-stone-50 text-stone-700'
                      }`}
                    >
                      <div className="font-semibold">MTN MoMo 🇬🇼</div>
                      <div className="text-[10px] text-stone-500">Mobile Money</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        paymentMethod === 'cash'
                          ? 'border-emerald-600 bg-emerald-50 font-bold text-emerald-950 ring-1 ring-emerald-600'
                          : 'border-stone-200 bg-stone-50 text-stone-700'
                      }`}
                    >
                      <div className="font-semibold">Dinheiro na Mão</div>
                      <div className="text-[10px] text-stone-500">Paga na Entrega</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('bank')}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        paymentMethod === 'bank'
                          ? 'border-blue-600 bg-blue-50 font-bold text-blue-950 ring-1 ring-blue-600'
                          : 'border-stone-200 bg-stone-50 text-stone-700'
                      }`}
                    >
                      <div className="font-semibold">Depósito / Banco</div>
                      <div className="text-[10px] text-stone-500">BAO, BDU, Ecobank</div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    {t.clientNotes}
                  </label>
                  <input
                    type="text"
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder={language === 'kri' ? 'Ligam antis di txiga...' : 'Ligue 10 minutos antes da entrega...'}
                    className="w-full text-xs px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {/* Free delivery callout if close */}
              {subtotalXOF < 20000 && (
                <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-xs text-emerald-900">
                  <span className="font-bold">
                    {language === 'kri' ? 'Dika di poupansa:' : 'Dica de poupança:'}
                  </span>{' '}
                  {language === 'kri'
                    ? `Falta ${formatPrice(20000 - subtotalXOF)} pa bu ganha entrega di borla na Bissau!`
                    : `Adicione mais ${formatPrice(20000 - subtotalXOF)} para ter entrega gratuita em Bissau!`}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer with Calculations and WhatsApp Trigger */}
        {items.length > 0 && (
          <div className="p-5 border-t border-stone-200 bg-stone-50 space-y-4">
            <div className="space-y-1.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>{t.subtotal}</span>
                <span className="font-mono font-semibold tabular-nums text-stone-900">
                  {formatPrice(subtotalXOF)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{t.deliveryFee}</span>
                <span className="font-mono font-semibold tabular-nums text-stone-900">
                  {isFreeDelivery ? (
                    <span className="text-emerald-700 font-bold">GRÁTIS</span>
                  ) : (
                    formatPrice(deliveryFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-200 text-base font-bold text-stone-900">
                <span>{t.total}</span>
                <span className="font-mono text-emerald-800 tabular-nums">
                  {formatPrice(totalXOF)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  // Also copy message to clipboard as backup
                  navigator.clipboard.writeText(generateWhatsAppMessage());
                }}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2.5 transition-all text-sm cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 text-white" />
                <span>{t.checkoutViaWhatsApp}</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </a>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyMessage}
                  className="flex-1 py-2 px-3 bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? (language === 'kri' ? 'Kopiadu!' : 'Copiado!') : (language === 'kri' ? 'Kopia Mensajen' : 'Copiar Texto')}</span>
                </button>

                <a
                  href={WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 bg-white hover:bg-stone-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{language === 'kri' ? 'Kanaal' : 'Canal'}</span>
                </a>
              </div>
            </div>

            <p className="text-[11px] text-stone-500 text-center">
              {t.whatsAppNotice}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
