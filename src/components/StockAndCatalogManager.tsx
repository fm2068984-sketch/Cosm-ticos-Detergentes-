import React, { useState, useRef } from 'react';
import {
  X,
  Plus,
  Package,
  Megaphone,
  Upload,
  Check,
  Copy,
  MessageCircle,
  ExternalLink,
  Trash2,
  RotateCcw,
  AlertTriangle,
  Boxes,
} from 'lucide-react';
import { Language, Product, WhatsAppChannelPost } from '../types';
import { PRESET_IMAGE_OPTIONS } from '../data/assets';
import { WHATSAPP_CHANNEL_URL, WHATSAPP_DISPLAY_PHONE } from '../data/products';

interface StockAndCatalogManagerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  products: Product[];
  onAddProduct: (product: Product, alsoPublishPost: boolean, customPost?: WhatsAppChannelPost) => void;
  onUpdateStock: (productId: string, newQty: number, newPrice?: number) => void;
  onDeleteCustomProduct: (productId: string) => void;
  onResetDefaults: () => void;
  onPublishChannelPost: (post: WhatsAppChannelPost) => void;
}

export const StockAndCatalogManager: React.FC<StockAndCatalogManagerProps> = ({
  isOpen,
  onClose,
  language,
  products,
  onAddProduct,
  onUpdateStock,
  onDeleteCustomProduct,
  onResetDefaults,
  onPublishChannelPost,
}) => {
  const [activeTab, setActiveTab] = useState<'new' | 'stock' | 'bulletin'>('new');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // New Product Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Product['category']>('cosmeticos');
  const [priceXOF, setPriceXOF] = useState('3500');
  const [originalPriceXOF, setOriginalPriceXOF] = useState('');
  const [volume, setVolume] = useState('500 ml');
  const [stockQty, setStockQty] = useState('25');
  const [tagText, setTagText] = useState(language === 'kri' ? 'Novu na Loja' : 'Novo na Loja');
  const [description, setDescription] = useState('');
  const [benefitsText, setBenefitsText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string>(PRESET_IMAGE_OPTIONS[1].src);
  const [alsoAnnounce, setAlsoAnnounce] = useState(true);

  // Feedback / Generated Share Message
  const [lastShareText, setLastShareText] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  if (!isOpen) return null;

  const isKri = language === 'kri';

  const categoryLabels: Record<Product['category'], { kri: string; por: string }> = {
    detergentes: { kri: 'Ditirjenti & Limpisa', por: 'Detergentes & Limpeza' },
    cosmeticos: { kri: 'Kusmetiku & Peli', por: 'Cosméticos & Pele' },
    cabelo: { kri: 'Kabelu & Pentiau', por: 'Cabelos & Penteados' },
    packs: { kri: 'Pakkoti Promosional', por: 'Packs Promocionais' },
  };

  // Offline image upload & canvas compression so localStorage stays lightweight
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 640;
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.78);
          setSelectedImage(compressedDataUrl);
        }
      };
      if (typeof ev.target?.result === 'string') {
        img.src = ev.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const buildProductAnnouncement = (prod: Product): string => {
    const priceStr = `${prod.priceXOF.toLocaleString('pt-PT')} FCFA`;
    const stockStr =
      prod.stockQty > 0
        ? `${prod.stockQty} ${isKri ? 'unidadi disponivel na stoki' : 'unidades disponíveis em estoque'}`
        : isKri
          ? 'Stoki esgotadu di momentu'
          : 'Temporariamente esgotado';

    if (isKri) {
      return `📢 *NOVIDADI NA COSMÉTICOS & DETERGENTES GB!* 🇬🇼✨\n\n🆕 *${prod.name.kri}*\n📦 *Volumi:* ${prod.volume}\n💰 *Presu:* ${priceStr}\n📊 *Stoki:* ${stockStr}\n\n${prod.description.kri}\n\n🛵 Entrega rápida na Bissau i interior!\n📞 Pidi na WhatsApp: *${WHATSAPP_DISPLAY_PHONE}*\n🔗 Kanaal: ${WHATSAPP_CHANNEL_URL}`;
    }

    return `📢 *NOVIDADE NA COSMÉTICOS & DETERGENTES GB!* 🇬🇼✨\n\n🆕 *${prod.name.por}*\n📦 *Tamanho:* ${prod.volume}\n💰 *Preço:* ${priceStr}\n📊 *Estoque:* ${stockStr}\n\n${prod.description.por}\n\n🛵 Entregas em Bissau e províncias!\n📞 Encomendas WhatsApp: *${WHATSAPP_DISPLAY_PHONE}*\n🔗 Canal Oficial: ${WHATSAPP_CHANNEL_URL}`;
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedPrice = Math.max(100, parseInt(priceXOF, 10) || 2500);
    const parsedOrig = originalPriceXOF ? parseInt(originalPriceXOF, 10) : undefined;
    const parsedStock = Math.max(0, parseInt(stockQty, 10) || 0);
    const parsedBenefits = benefitsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const newProduct: Product = {
      id: `custom-${Date.now()}`,
      name: {
        kri: name.trim(),
        por: name.trim(),
      },
      category,
      categoryLabel: categoryLabels[category],
      priceXOF: parsedPrice,
      originalPriceXOF: parsedOrig && parsedOrig > parsedPrice ? parsedOrig : undefined,
      volume: volume.trim() || 'Unidade',
      image: selectedImage,
      rating: 5.0,
      reviewsCount: 1,
      inStock: parsedStock > 0,
      stockQty: parsedStock,
      isCustom: true,
      tag: tagText.trim()
        ? {
            kri: tagText.trim(),
            por: tagText.trim(),
          }
        : undefined,
      description: {
        kri: description.trim() || `${name.trim()} — kualidadi garantidu na Cosméticos & Detergentes GB.`,
        por: description.trim() || `${name.trim()} — qualidade garantida pela Cosméticos & Detergentes GB.`,
      },
      benefits: {
        kri: parsedBenefits.length > 0 ? parsedBenefits : ['Kualidadi garantidu na Guiné-Bissau', 'Disponivel pa entrega rápida'],
        por: parsedBenefits.length > 0 ? parsedBenefits : ['Qualidade certificada na Guiné-Bissau', 'Disponível para entrega imediata'],
      },
      howToUse: {
        kri: 'Usa konformi orientaçon di embalajen.',
        por: 'Utilizar conforme as recomendações da embalagem.',
      },
    };

    const channelPost: WhatsAppChannelPost | undefined = alsoAnnounce
      ? {
          id: `post-${Date.now()}`,
          date: isKri ? 'Agora mesmu' : 'Agora mesmo',
          title: {
            kri: `NOVU PRODUTU: ${newProduct.name.kri}`,
            por: `NOVO PRODUTO: ${newProduct.name.por}`,
          },
          message: {
            kri: `${newProduct.description.kri} Presu: ${parsedPrice.toLocaleString('pt-PT')} FCFA · Stoki: ${parsedStock} unidadi!`,
            por: `${newProduct.description.por} Preço: ${parsedPrice.toLocaleString('pt-PT')} FCFA · Estoque atual: ${parsedStock} unidades!`,
          },
          badge: {
            kri: tagText.trim() || 'Novidadi',
            por: tagText.trim() || 'Novidade',
          },
          likes: 1,
          productId: newProduct.id,
        }
      : undefined;

    onAddProduct(newProduct, alsoAnnounce, channelPost);

    const shareMessage = buildProductAnnouncement(newProduct);
    setLastShareText(shareMessage);

    // Reset basic fields for next entry
    setName('');
    setDescription('');
    setBenefitsText('');
    setOriginalPriceXOF('');
  };

  const handleBroadcastSingleStock = (prod: Product) => {
    const shareMessage = buildProductAnnouncement(prod);
    const stockPost: WhatsAppChannelPost = {
      id: `stock-post-${Date.now()}`,
      date: isKri ? 'Atualizaçon di Stoki' : 'Atualização de Estoque',
      title: {
        kri: prod.stockQty > 0 ? `STOKI DISPONÍVEL: ${prod.name.kri}` : `AVISO DI STOKI: ${prod.name.kri}`,
        por: prod.stockQty > 0 ? `ESTOQUE DISPONÍVEL: ${prod.name.por}` : `AVISO DE ESTOQUE: ${prod.name.por}`,
      },
      message: {
        kri:
          prod.stockQty > 0
            ? `Tem ${prod.stockQty} unidadi na stoki agora! Presu: ${prod.priceXOF.toLocaleString('pt-PT')} FCFA. Garanti di bu antis di kaba!`
            : `Produtu sta esgotadu di momentu na armazém. Manda mensajen pa reserva na prósimu carga!`,
        por:
          prod.stockQty > 0
            ? `Temos ${prod.stockQty} unidades disponíveis neste momento! Preço: ${prod.priceXOF.toLocaleString('pt-PT')} FCFA. Faça já o seu pedido.`
            : `Este produto encontra-se temporariamente esgotado. Contacte-nos para reservar na próxima reposição.`,
      },
      badge: {
        kri: prod.stockQty > 0 ? `${prod.stockQty} na Stoki` : 'Esgotadu',
        por: prod.stockQty > 0 ? `${prod.stockQty} em Estoque` : 'Esgotado',
      },
      likes: 1,
      productId: prod.id,
    };

    onPublishChannelPost(stockPost);
    setLastShareText(shareMessage);
  };

  // Build Full Stock Bulletin for WhatsApp Channel
  const buildFullStockBulletin = () => {
    const available = products.filter((p) => p.stockQty > 0);
    const outOfStock = products.filter((p) => p.stockQty === 0);

    let msg = isKri
      ? `📋 *BOLETIM DI STOKI — COSMÉTICOS & DETERGENTES GB* 🇬🇼\n\nProdutus disponivel oji na armazém:\n\n`
      : `📋 *BOLETIM DE ESTOQUE — COSMÉTICOS & DETERGENTES GB* 🇬🇼\n\nProdutos disponíveis hoje para entrega:\n\n`;

    available.forEach((p, idx) => {
      msg += `${idx + 1}. *${p.name[language]}* — ${p.priceXOF.toLocaleString('pt-PT')} FCFA (${p.stockQty} ${isKri ? 'un.' : 'unid.'})\n`;
    });

    if (outOfStock.length > 0) {
      msg += isKri ? `\n⏳ *Ta txiga na prósimu carga (Esgotadu):*\n` : `\n⏳ *Em reposição (Esgotados no momento):*\n`;
      outOfStock.forEach((p) => {
        msg += `- ${p.name[language]}\n`;
      });
    }

    msg += isKri
      ? `\n🛵 Entrega na Bissau i provínsias!\n📞 WhatsApp: *${WHATSAPP_DISPLAY_PHONE}*\n🔗 Kanaal: ${WHATSAPP_CHANNEL_URL}`
      : `\n🛵 Entregas em Bissau e províncias!\n📞 WhatsApp: *${WHATSAPP_DISPLAY_PHONE}*\n🔗 Canal Oficial: ${WHATSAPP_CHANNEL_URL}`;

    return msg;
  };

  const fullBulletinText = buildFullStockBulletin();
  const totalUnits = products.reduce((sum, p) => sum + p.stockQty, 0);
  const lowStockCount = products.filter((p) => p.stockQty > 0 && p.stockQty <= 5).length;
  const outOfStockCount = products.filter((p) => p.stockQty === 0).length;

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 rounded-lg text-white">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold">
                {isKri ? 'Divulga Produtus & Jeri Stoki' : 'Divulgar Produtos & Gestão de Estoque'}
              </h2>
              <p className="text-[11px] text-stone-400">
                {isKri
                  ? 'Ta guarda na telemóvel — ta funsiona 100% sem internet!'
                  : 'Armazenamento local ativo — funciona 100% sem Internet (Offline)'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-white hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-3 bg-stone-100 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 bg-stone-200/70 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('new')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'new' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isKri ? 'Novu Produtu' : 'Novo Produto'}</span>
            </button>

            <button
              onClick={() => setActiveTab('stock')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'stock' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>{isKri ? `Jeri Stoki (${products.length})` : `Gerir Estoque (${products.length})`}</span>
            </button>

            <button
              onClick={() => setActiveTab('bulletin')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'bulletin' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>{isKri ? 'Lista di Stoki pa WhatsApp' : 'Boletim de Estoque'}</span>
            </button>
          </div>

          {/* Summary KPI strip */}
          <div className="flex items-center gap-3 text-xs text-stone-600 tabular-nums">
            <span>
              <strong className="text-stone-900">{totalUnits}</strong> {isKri ? 'unidadi' : 'unidades'}
            </span>
            <span aria-hidden="true">·</span>
            <span className={lowStockCount > 0 ? 'text-amber-700 font-semibold' : ''}>
              {lowStockCount} {isKri ? 'pouku stoki' : 'baixo'}
            </span>
            <span aria-hidden="true">·</span>
            <span className={outOfStockCount > 0 ? 'text-rose-700 font-semibold' : ''}>
              {outOfStockCount} {isKri ? 'esgotadu' : 'esgotados'}
            </span>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Announcement Ready Banner if just published */}
          {lastShareText && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>
                    {isKri
                      ? 'Guardadu i prontu pa divulga na Kanaal di WhatsApp!'
                      : 'Guardado no catálogo e pronto para divulgar no Canal do WhatsApp!'}
                  </span>
                </div>
                <button
                  onClick={() => setLastShareText(null)}
                  className="text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  {isKri ? 'Fidja' : 'Fechar'}
                </button>
              </div>

              <pre className="text-xs font-sans whitespace-pre-wrap bg-white p-3 rounded-lg border border-emerald-200 text-stone-800 max-h-40 overflow-y-auto">
                {lastShareText}
              </pre>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => copyText(lastShareText)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {copiedShare ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedShare ? (isKri ? 'Kopiadu!' : 'Copiado!') : (isKri ? 'Kopia Anúnsiu' : 'Copiar Anúncio')}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(lastShareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isKri ? 'Manda no WhatsApp' : 'Enviar no WhatsApp'}</span>
                </a>

                <a
                  href={WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-stone-100 text-emerald-800 border border-emerald-300 text-xs font-semibold rounded-lg"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isKri ? 'Abri Kanaal' : 'Abrir Canal'}</span>
                </a>
              </div>
            </div>
          )}

          {/* TAB 1: NEW PRODUCT FORM */}
          {activeTab === 'new' && (
            <form onSubmit={handleCreateProduct} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {isKri ? 'Nomi di Produtu *' : 'Nome do Produto *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      isKri
                        ? 'Ex: Sabom Líkuidu Omo Bissau 2L ou Creme di Karité...'
                        : 'Ex: Sabonete Líquido Aloe Vera 500ml ou Detergente Concentrado...'
                    }
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {isKri ? 'Kategoria' : 'Categoria'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Product['category'])}
                    className="w-full text-xs sm:text-sm px-3 py-2.5 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  >
                    <option value="detergentes">{categoryLabels.detergentes[language]}</option>
                    <option value="cosmeticos">{categoryLabels.cosmeticos[language]}</option>
                    <option value="cabelo">{categoryLabels.cabelo[language]}</option>
                    <option value="packs">{categoryLabels.packs[language]}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {isKri ? 'Tamanhu / Volumi' : 'Tamanho / Volume'}
                  </label>
                  <input
                    type="text"
                    value={volume}
                    onChange={(e) => setVolume(e.target.value)}
                    placeholder="Ex: 500 ml, 1.5 Litros, 3kg"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {isKri ? 'Presu (FCFA) *' : 'Preço de Venda (FCFA) *'}
                  </label>
                  <input
                    type="number"
                    min="50"
                    step="50"
                    required
                    value={priceXOF}
                    onChange={(e) => setPriceXOF(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {isKri ? 'Kuantidadi na Stoki (Unidadi) *' : 'Quantidade em Estoque (Unidades) *'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stockQty}
                    onChange={(e) => setStockQty(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {isKri ? 'Presu Antigu (opsional)' : 'Preço Anterior / Riscado (opcional)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={originalPriceXOF}
                    onChange={(e) => setOriginalPriceXOF(e.target.value)}
                    placeholder="Ex: 4500"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {isKri ? 'Etiketa di Destaqui (opsional)' : 'Etiqueta / Destaque (opcional)'}
                  </label>
                  <input
                    type="text"
                    value={tagText}
                    onChange={(e) => setTagText(e.target.value)}
                    placeholder="Ex: Novu na Loja, Chegada Hoje"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>
              </div>

              {/* Description & Benefits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {isKri ? 'Diskriçon di Produtu' : 'Descrição do Produto'}
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={
                      isKri
                        ? 'Skrebi kuma ki produtu ta funsiona i pa ke ki el bon...'
                        : 'Descreva os principais detalhes e fragrância do produto...'
                    }
                    className="w-full text-xs px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {isKri ? 'Vantaens (un pa linha)' : 'Vantagens / Benefícios (1 por linha)'}
                  </label>
                  <textarea
                    rows={3}
                    value={benefitsText}
                    onChange={(e) => setBenefitsText(e.target.value)}
                    placeholder={
                      isKri
                        ? 'Txeru ta dura 48 óras\nKa ta straga mô'
                        : 'Fragrância duradoura\nEntrega no mesmo dia em Bissau'
                    }
                    className="w-full text-xs px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>
              </div>

              {/* Image Selection (Upload offline OR Preset) */}
              <div className="space-y-2.5 pt-2 border-t border-stone-200">
                <label className="block text-xs font-semibold text-stone-700">
                  {isKri ? 'Fotu di Produtu (Skodji ou Karrega di Telemóvel)' : 'Imagem do Produto (Carregar Foto ou Escolher Modelo)'}
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{isKri ? 'Karrega Fotu (Offline)' : 'Carregar Foto do Dispositivo'}</span>
                  </button>

                  {PRESET_IMAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedImage(opt.src)}
                      className={`p-1 rounded-lg border transition-all cursor-pointer flex items-center gap-2 pr-2.5 ${
                        selectedImage === opt.src
                          ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600'
                          : 'border-stone-200 bg-white hover:border-stone-400'
                      }`}
                    >
                      <img
                        src={opt.src}
                        alt={opt.label}
                        className="w-8 h-8 rounded object-cover"
                      />
                      <span className="text-[11px] font-medium text-stone-700">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Publish to Channel Feed option */}
              <div className="flex items-center justify-between pt-3 border-t border-stone-200 flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={alsoAnnounce}
                    onChange={(e) => setAlsoAnnounce(e.target.checked)}
                    className="rounded border-stone-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>
                    {isKri
                      ? 'Publica logo na "Transmisons di Kanaal" i gera anúnsiu pa WhatsApp'
                      : 'Publicar automaticamente nas "Transmissões do Canal" e gerar anúncio WhatsApp'}
                  </span>
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isKri ? 'Guarda & Divulga Produtu' : 'Guardar & Divulgar Produto'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: INVENTORY / STOCK MANAGEMENT */}
          {activeTab === 'stock' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="text-xs text-stone-600">
                  {isKri
                    ? 'Aumenta ou diminui kuantidadi di stoki. Muda tudu na óra mesmu sem internet.'
                    : 'Ajuste o estoque ou preço em FCFA em tempo real (salvo localmente mesmo sem Internet).'}
                </p>

                <button
                  onClick={onResetDefaults}
                  className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isKri ? 'Restaura Katalogu Padrão' : 'Restaurar Catálogo Inicial'}</span>
                </button>
              </div>

              <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl overflow-hidden">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    className="p-3.5 sm:p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/70"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={prod.image}
                        alt={prod.name[language]}
                        className="w-12 h-12 rounded-lg object-cover border border-stone-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-900 truncate">
                          {prod.name[language]}
                        </div>
                        <div className="text-[11px] text-stone-500 flex items-center gap-2 mt-0.5">
                          <span className="font-mono font-semibold text-emerald-800">
                            {prod.priceXOF.toLocaleString('pt-PT')} FCFA
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{prod.volume}</span>
                          {prod.stockQty === 0 ? (
                            <span className="text-rose-700 font-bold">· {isKri ? 'Esgotadu' : 'Esgotado'}</span>
                          ) : prod.stockQty <= 5 ? (
                            <span className="text-amber-700 font-bold inline-flex items-center gap-0.5">
                              · <AlertTriangle className="w-3 h-3" /> {prod.stockQty} {isKri ? 'un.' : 'unid.'}
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-semibold">· {prod.stockQty} {isKri ? 'un.' : 'unid.'}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="flex items-center border border-stone-300 rounded-lg bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onUpdateStock(prod.id, Math.max(0, prod.stockQty - 1))}
                          className="px-2.5 py-1 text-xs font-bold text-stone-700 hover:bg-stone-100 cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={prod.stockQty}
                          onChange={(e) => onUpdateStock(prod.id, Math.max(0, parseInt(e.target.value, 10) || 0))}
                          className="w-12 text-center text-xs font-mono font-bold tabular-nums py-1 focus:outline-none"
                          aria-label="Quantidade em estoque"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateStock(prod.id, prod.stockQty + 1)}
                          className="px-2.5 py-1 text-xs font-bold text-stone-700 hover:bg-stone-100 cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onUpdateStock(prod.id, prod.stockQty + 10)}
                        className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-[11px] font-semibold cursor-pointer"
                        title="Adicionar +10 unidades"
                      >
                        +10
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdateStock(prod.id, 0)}
                        className="px-2.5 py-1.5 bg-stone-100 hover:bg-rose-100 text-stone-700 hover:text-rose-800 rounded-lg text-[11px] font-semibold cursor-pointer"
                      >
                        {isKri ? 'Zera' : 'Esgotar'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBroadcastSingleStock(prod)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-semibold cursor-pointer"
                        title="Gerar divulgação de estoque"
                      >
                        <Megaphone className="w-3 h-3" />
                        <span>{isKri ? 'Divulga' : 'Divulgar'}</span>
                      </button>

                      {prod.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomProduct(prod.id)}
                          className="p-1.5 text-stone-400 hover:text-rose-600 cursor-pointer"
                          title="Remover produto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: FULL STOCK BULLETIN FOR WHATSAPP */}
          {activeTab === 'bulletin' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-stone-900">
                  {isKri
                    ? 'Boletim Kompletu di Stoki pa Kanaal di WhatsApp'
                    : 'Boletim Completo de Estoque para o Canal do WhatsApp'}
                </h3>
                <p className="text-xs text-stone-600">
                  {isKri
                    ? 'Lista aktualizada ku tudu produtus ki tem na stoki oji. Kopia i manda na bu kanaal.'
                    : 'Resumo automático gerado a partir do estoque atual para partilhar com seguidores e revendedores.'}
                </p>
              </div>

              <pre className="p-4 bg-stone-950 text-emerald-50 rounded-xl text-xs font-sans whitespace-pre-wrap leading-relaxed border border-stone-800 max-h-80 overflow-y-auto">
                {fullBulletinText}
              </pre>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => copyText(fullBulletinText)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {copiedShare ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedShare ? (isKri ? 'Kopiadu!' : 'Copiado!') : (isKri ? 'Kopia Lista di Stoki' : 'Copiar Boletim de Estoque')}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(fullBulletinText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{isKri ? 'Manda no WhatsApp' : 'Enviar pelo WhatsApp'}</span>
                </a>

                <a
                  href={WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-lg"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{isKri ? 'Abri Kanaal Ofisial' : 'Abrir Canal Oficial'}</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
