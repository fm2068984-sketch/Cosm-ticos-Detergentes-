import React, { useState } from 'react';
import { MessageCircle, ExternalLink, Volume2, Heart, QrCode, Copy, Check, Smartphone, Phone, AlertCircle, Megaphone } from 'lucide-react';
import { Language, WhatsAppChannelPost } from '../types';
import { translations } from '../data/translations';
import { WHATSAPP_CHANNEL_URL, WHATSAPP_PHONE_NUMBER } from '../data/products';

interface WhatsAppChannelBannerProps {
  language: Language;
  channelPosts: WhatsAppChannelPost[];
  onOpenStockManager: () => void;
}

export const WhatsAppChannelBanner: React.FC<WhatsAppChannelBannerProps> = ({
  language,
  channelPosts,
  onOpenStockManager,
}) => {
  const t = translations[language];
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [likes, setLikes] = useState<{ [key: string]: number }>({
    'post-01': 184,
    'post-02': 247,
    'post-03': 312,
  });
  const [likedPosts, setLikedPosts] = useState<{ [key: string]: boolean }>({});
  const [showQrModal, setShowQrModal] = useState(false);

  const toggleLike = (id: string, initialLikes: number) => {
    const current = likes[id] ?? initialLikes;
    if (likedPosts[id]) {
      setLikes((prev) => ({ ...prev, [id]: current - 1 }));
      setLikedPosts((prev) => ({ ...prev, [id]: false }));
    } else {
      setLikes((prev) => ({ ...prev, [id]: current + 1 }));
      setLikedPosts((prev) => ({ ...prev, [id]: true }));
    }
  };

  const handleCopyChannelLink = () => {
    navigator.clipboard.writeText(WHATSAPP_CHANNEL_URL);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3500);
  };

  const handlePlayVoice = () => {
    setIsPlayingAudio(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const message =
        language === 'kri'
          ? 'Ola! Nô kanaal ofisial di Cosméticos & Detergentes GB sta prontu ku novu stoki di sabom ku loçon di bilesa na Bissau. Manda bu mensajen oji!'
          : 'Olá! O nosso canal oficial de Cosméticos & Detergentes GB já está disponível com novo stock de sabão concentrado e loção hidratante em Bissau. Junte-se já ao canal!';
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = 'pt-PT';
      utterance.rate = 0.95;
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setIsPlayingAudio(false), 4000);
    }
  };

  return (
    <section id="canal-whatsapp" className="py-16 sm:py-20 bg-stone-100/70 border-y border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          {/* Channel Header Banner */}
          <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-6 sm:p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>{t.channelVerified}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.channelFollowers}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                  {t.channelSectionTitle}
                </h2>
                <p className="text-sm sm:text-base text-emerald-100 max-w-2xl">
                  {t.channelSectionSubtitle}
                </p>
              </div>

              {/* Action Buttons with Direct Link, Copy and QR */}
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold rounded-xl shadow-sm transition-all text-xs sm:text-sm cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-stone-950 shrink-0" />
                  <span>{t.channelJoinBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-stone-950 shrink-0" />
                </a>

                <button
                  onClick={handleCopyChannelLink}
                  className="inline-flex items-center gap-2 px-4 py-3 bg-emerald-700/70 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl border border-emerald-500/50 transition-colors cursor-pointer"
                  title="Copiar link do canal"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4 text-emerald-200" />}
                  <span>{copiedLink ? (language === 'kri' ? 'Link Kopiadu!' : 'Link Copiado!') : (language === 'kri' ? 'Kopia Link' : 'Copiar Link')}</span>
                </button>

                <button
                  onClick={() => setShowQrModal(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-3 bg-emerald-700/60 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl border border-emerald-500/40 transition-colors cursor-pointer"
                  title="Ver QR Code do Canal"
                >
                  <QrCode className="w-4 h-4 text-emerald-200" />
                  <span className="hidden sm:inline">QR Code</span>
                </button>
              </div>
            </div>

            {/* Assistance Notice */}
            <div className="mt-4 pt-3 border-t border-emerald-700/40 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-200">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs">
                <AlertCircle className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>
                  {language === 'kri'
                    ? 'Kanaal ka dbrí na bu navegador? Clica em "Kopia Link" pa kola no WhatsApp ou abri o QR Code.'
                    : 'O canal não abriu automaticamente? Clique em "Copiar Link" ou digitalize o QR Code com o telemóvel.'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={`whatsapp://channel?id=0029Vb7tU7l3QxRuOJ6MqV0y`}
                  className="hover:text-white underline text-[11px] font-medium"
                >
                  {language === 'kri' ? 'Abri direto na App do WhatsApp' : 'Abrir direto na App do WhatsApp'}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
                    'Ola! Pode enviar-me o link direto do Canal de WhatsApp da Cosméticos & Detergentes GB?'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline text-[11px] font-medium"
                >
                  {language === 'kri' ? 'Pidi Link pa WhatsApp' : 'Pedir Link por Mensagem'}
                </a>
              </div>
            </div>

            {/* Quick Audio Preview Bar */}
            <div className="mt-4 pt-4 border-t border-emerald-700/60 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePlayVoice}
                  disabled={isPlayingAudio}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    isPlayingAudio
                      ? 'bg-emerald-400 text-stone-950 animate-pulse'
                      : 'bg-emerald-950/60 hover:bg-emerald-950 text-emerald-200 border border-emerald-600/40'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{isPlayingAudio ? (language === 'kri' ? 'Ta toka...' : 'A reproduzir...') : t.channelListenVoice}</span>
                </button>
                <span className="text-xs text-emerald-200 hidden sm:inline">
                  {language === 'kri'
                    ? 'Mensajen di voz direto di armazém di Bandim'
                    : 'Áudio oficial do nosso entreposto em Bandim'}
                </span>
              </div>

              <div className="text-xs text-emerald-200 font-mono">
                WhatsApp Channel ID: <span className="text-white font-bold">0029Vb7tU7l3QxRuOJ6MqV0y</span>
              </div>
            </div>
          </div>

          {/* WhatsApp Channel Broadcast Feed */}
          <div className="p-6 sm:p-8 bg-stone-50/50">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900">
                  {language === 'kri' ? 'Transmisons di Kanaal' : 'Transmissões do Canal'}
                </h3>
                <p className="text-xs text-stone-500">
                  {language === 'kri'
                    ? 'Mensajens i novidadis di stoki ki ta txiga na Bissau'
                    : 'Publicações de novos produtos e informações de estoque para os seguidores'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={onOpenStockManager}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>{language === 'kri' ? 'Divulga Novidadi / Stoki' : 'Divulgar Novidade / Estoque'}</span>
                </button>

                <a
                  href={WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline inline-flex items-center gap-1"
                >
                  <span>{language === 'kri' ? 'Ver tudu no WhatsApp' : 'Ver tudo no WhatsApp'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {channelPosts.slice(0, 6).map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between hover:border-emerald-300 transition-all shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        {post.badge[language]}
                      </span>
                      <span>{post.date}</span>
                    </div>

                    <h4 className="text-sm font-bold text-stone-900 leading-snug">
                      {post.title[language]}
                    </h4>

                    <p className="text-xs text-stone-600 leading-relaxed">
                      {post.message[language]}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                    <button
                      onClick={() => toggleLike(post.id, post.likes)}
                      className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        likedPosts[post.id] ? 'text-rose-600 font-semibold' : 'hover:text-stone-900'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${likedPosts[post.id] ? 'fill-rose-600 text-rose-600' : ''}`}
                      />
                      <span>{likes[post.id] ?? post.likes}</span>
                    </button>

                    <a
                      href={WHATSAPP_CHANNEL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-700 font-medium hover:underline"
                    >
                      <span>{language === 'kri' ? 'Konmenta no WhatsApp' : 'Ver no Canal'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* QR Code & Multi-Channel Access Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center space-y-4 border border-stone-200 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
              <MessageCircle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-serif font-bold text-stone-900">
              {language === 'kri' ? 'Djunta na Kanaal di WhatsApp' : 'Aceder ao Canal do WhatsApp'}
            </h3>

            <p className="text-xs text-stone-600">
              {language === 'kri'
                ? 'Skodji a forma mais fásil pa abri o kanaal no bu telefone ou computador:'
                : 'Selecione a forma mais rápida para aceder ao canal no seu dispositivo:'}
            </p>

            {/* Generated QR Code Visual Display using SVG */}
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 inline-block mx-auto">
              <svg
                className="w-44 h-44 mx-auto"
                viewBox="0 0 200 200"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect width="200" height="200" fill="white" />
                {/* QR corner squares */}
                <rect x="20" y="20" width="45" height="45" fill="#047857" rx="6" />
                <rect x="28" y="28" width="29" height="29" fill="white" rx="3" />
                <rect x="35" y="35" width="15" height="15" fill="#047857" rx="2" />

                <rect x="135" y="20" width="45" height="45" fill="#047857" rx="6" />
                <rect x="143" y="28" width="29" height="29" fill="white" rx="3" />
                <rect x="150" y="35" width="15" height="15" fill="#047857" rx="2" />

                <rect x="20" y="135" width="45" height="45" fill="#047857" rx="6" />
                <rect x="28" y="143" width="29" height="29" fill="white" rx="3" />
                <rect x="35" y="150" width="15" height="15" fill="#047857" rx="2" />

                {/* Pattern dots */}
                <rect x="75" y="25" width="10" height="10" fill="#1c1917" />
                <rect x="95" y="25" width="10" height="10" fill="#1c1917" />
                <rect x="115" y="25" width="10" height="10" fill="#1c1917" />
                <rect x="75" y="45" width="15" height="10" fill="#1c1917" />
                <rect x="100" y="45" width="10" height="15" fill="#1c1917" />

                <rect x="25" y="75" width="10" height="10" fill="#1c1917" />
                <rect x="45" y="75" width="15" height="10" fill="#1c1917" />
                <rect x="75" y="75" width="20" height="20" fill="#047857" rx="4" />
                <rect x="105" y="75" width="10" height="10" fill="#1c1917" />
                <rect x="125" y="75" width="15" height="15" fill="#1c1917" />
                <rect x="150" y="75" width="10" height="10" fill="#1c1917" />
                <rect x="170" y="75" width="10" height="10" fill="#1c1917" />

                <rect x="25" y="95" width="15" height="10" fill="#1c1917" />
                <rect x="50" y="95" width="10" height="15" fill="#1c1917" />
                <rect x="105" y="95" width="20" height="10" fill="#1c1917" />
                <rect x="145" y="95" width="10" height="10" fill="#1c1917" />
                <rect x="165" y="95" width="15" height="10" fill="#1c1917" />

                <rect x="75" y="115" width="10" height="15" fill="#1c1917" />
                <rect x="95" y="115" width="15" height="10" fill="#1c1917" />
                <rect x="120" y="115" width="10" height="10" fill="#1c1917" />
                <rect x="140" y="115" width="15" height="15" fill="#1c1917" />
                <rect x="165" y="115" width="10" height="10" fill="#1c1917" />

                <rect x="75" y="145" width="15" height="10" fill="#1c1917" />
                <rect x="100" y="145" width="10" height="15" fill="#1c1917" />
                <rect x="120" y="145" width="25" height="10" fill="#1c1917" />
                <rect x="155" y="145" width="10" height="10" fill="#1c1917" />

                <rect x="75" y="165" width="10" height="15" fill="#1c1917" />
                <rect x="95" y="165" width="20" height="10" fill="#1c1917" />
                <rect x="125" y="165" width="10" height="10" fill="#1c1917" />
                <rect x="145" y="165" width="20" height="15" fill="#1c1917" />

                <circle cx="100" cy="100" r="16" fill="#22c55e" />
                <path
                  d="M94 103C95.5 106 97.5 107.5 100.5 108.5L102.5 106.5C102.8 106.2 103.3 106.1 103.7 106.3C105 106.8 106.5 107 108 107C108.6 107 109 107.4 109 108V111C109 111.6 108.6 112 108 112C99.7 112 93 105.3 93 97C93 96.4 93.4 96 94 96H97C97.6 96 98 96.4 98 97C98 98.5 98.2 100 98.7 101.3C98.9 101.7 98.8 102.2 98.5 102.5L96.5 104.5"
                  fill="white"
                  transform="translate(1, -2) scale(0.9)"
                />
              </svg>
            </div>

            {/* Direct Copyable Link Box */}
            <div className="flex items-center gap-1.5 p-2 bg-stone-100 rounded-lg border border-stone-200 text-left">
              <input
                type="text"
                readOnly
                value={WHATSAPP_CHANNEL_URL}
                className="w-full text-xs font-mono bg-transparent text-stone-700 outline-none select-all"
              />
              <button
                onClick={handleCopyChannelLink}
                className="p-1.5 bg-white hover:bg-stone-200 text-stone-700 rounded border border-stone-300 transition-colors cursor-pointer shrink-0"
                title="Copiar"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Alternative Action Links */}
            <div className="space-y-2 text-xs">
              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{language === 'kri' ? 'Abri no Navegador' : 'Abrir no Navegador'}</span>
              </a>

              <a
                href="whatsapp://channel?id=0029Vb7tU7l3QxRuOJ6MqV0y"
                className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold rounded-lg border border-emerald-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-emerald-700" />
                <span>{language === 'kri' ? 'Abri na Aplicaçon WhatsApp Móvel' : 'Abrir na Aplicação WhatsApp'}</span>
              </a>

              <a
                href={`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
                  'Ola! Pode mandar-me o link direto do Canal de WhatsApp da loja?'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{language === 'kri' ? 'Pidi Link pa WhatsApp (+245 955 519 558)' : 'Pedir Link por Mensagem (+245 955 519 558)'}</span>
              </a>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowQrModal(false)}
                className="w-full py-2 text-stone-500 hover:text-stone-800 text-xs font-semibold cursor-pointer"
              >
                {language === 'kri' ? 'Fidja' : 'Fechar Janela'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
