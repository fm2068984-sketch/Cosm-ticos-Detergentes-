import React, { useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Copy,
  Check,
  MessageCircle,
  ExternalLink,
  RefreshCw,
  ShoppingBag,
  Megaphone,
  Flame,
  Users,
  Link2,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Language, Product, WhatsAppChannelPost, WhatsAppGroupConfig } from '../types';
import { translations } from '../data/translations';
import { WHATSAPP_CHANNEL_URL, WHATSAPP_PHONE_NUMBER, WHATSAPP_DISPLAY_PHONE } from '../data/products';

interface AiSalesMarketingHubProps {
  language: Language;
  products: Product[];
  groupConfig: WhatsAppGroupConfig;
  onSaveGroupConfig: (config: WhatsAppGroupConfig) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onPublishChannelPost?: (post: WhatsAppChannelPost) => void;
}

interface Message {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  recommendedProductIds?: string[];
}

interface SuggestedCartItem {
  productId: string;
  quantity: number;
}

export const AiSalesMarketingHub: React.FC<AiSalesMarketingHubProps> = ({
  language,
  products,
  groupConfig,
  onSaveGroupConfig,
  onAddToCart,
  onPublishChannelPost,
}) => {
  const t = translations[language];
  const isKri = language === 'kri';

  // Tabs: 'group' (Grupo WhatsApp Vendas), 'sales' (Chat Vendedor IA), 'marketing' (Campanhas)
  const [activeTab, setActiveTab] = useState<'group' | 'sales' | 'marketing'>('group');

  // Group Link Setup Panel State
  const [isEditingGroup, setIsEditingGroup] = useState(false);
  const [draftGroupName, setDraftGroupName] = useState(groupConfig.name);
  const [draftGroupUrl, setDraftGroupUrl] = useState(groupConfig.inviteUrl);
  const [groupUrlError, setGroupUrlError] = useState<string | null>(null);
  const [copiedGroupUrl, setCopiedGroupUrl] = useState(false);
  const [showWelcomeScript, setShowWelcomeScript] = useState(false);
  const [copiedWelcome, setCopiedWelcome] = useState(false);

  const hasValidGroupUrl = /^https:\/\/(chat\.whatsapp\.com|wa\.me)\//i.test(groupConfig.inviteUrl.trim());

  // Tab 1: WhatsApp Group Sales Responder State
  const [groupCustomerName, setGroupCustomerName] = useState('');
  const [groupCustomerMsg, setGroupCustomerMsg] = useState('');
  const [includeGroupInvite, setIncludeGroupInvite] = useState(true);
  const [isGroupLoading, setIsGroupLoading] = useState(false);
  const [groupError, setGroupError] = useState<string | null>(null);
  const [groupReply, setGroupReply] = useState<string>(
    isKri
      ? `Ola família di grupo! 👋✨\n\nTudu nô produtus sta na stoki oji na Bissau:\n• *Ditirjenti Brilho Bissau 1.5L* — 2.500 FCFA\n• *Sabom em Pó Lumin Fresh 3kg* — 4.500 FCFA\n• *Mantega di Karité pura 250g* — 3.500 FCFA\n• *Pakkoti Família* — 13.500 FCFA\n\n🛵 Entrega na Bissau na 2–4 óras.\n💳 Orange Money, MTN ou Dinheru na mô.\n👉 Pa konfirma bu pedidu, manda mensajen na privado: *${WHATSAPP_DISPLAY_PHONE}*`
      : `Olá pessoal do grupo! 👋✨\n\nTemos todos estes produtos disponíveis hoje em Bissau:\n• *Detergente Brilho Bissau 1.5L* — 2.500 FCFA\n• *Sabão em Pó Lumin Fresh 3kg* — 4.500 FCFA\n• *Manteiga Pura de Karité 250g* — 3.500 FCFA\n• *Pack Completo Família* — 13.500 FCFA\n\n🛵 Entregas em 2 a 4 horas em Bissau.\n💳 Aceitamos Orange Money, MTN e Dinheiro na Entrega.\n👉 Confirme o seu pedido connosco no privado: *${WHATSAPP_DISPLAY_PHONE}*`
  );
  const [privateFollowUp, setPrivateFollowUp] = useState<string>(
    isKri
      ? `Ola! N odja bu interesi na grupo di Cosméticos & Detergentes GB. Kual bairru di Bissau ki bu sta pa nô manda entrega oji?`
      : `Olá! Vi a sua mensagem no grupo da Cosméticos & Detergentes GB. Em que bairro de Bissau prefere receber e prefere pagar por Orange Money, MTN ou Dinheiro?`
  );
  const [suggestedItems, setSuggestedItems] = useState<SuggestedCartItem[]>([
    { productId: 'pack-01', quantity: 1 },
  ]);
  const [copiedGroupReply, setCopiedGroupReply] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  // Tab 2: Direct AI Sales Chat State
  const [salesMessages, setSalesMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'agent',
      text: isKri
        ? 'Ola! Ami i bu ajenti di vendas di Cosméticos & Detergentes GB. Kuse ki bu misti pa bu kaza ou bu peli oji? Bu pode puntan sobri sabom, mantega di karité, stoki atual ou entregas na Bissau!'
        : 'Olá! Sou o Agente de Vendas da Cosméticos & Detergentes GB. Em que posso ajudar hoje? Consulto o nosso estoque em tempo real, calculo preços em FCFA e ajudo a fechar a sua encomenda para Bissau ou interior!',
      timestamp: 'Agora',
      recommendedProductIds: ['det-01', 'cos-01', 'pack-01'],
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isSalesLoading, setIsSalesLoading] = useState(false);
  const [salesError, setSalesError] = useState<{ message: string; lastQuery: string } | null>(null);

  // Tab 3: Marketing Campaign Generator State
  const [marketingTopic, setMarketingTopic] = useState<'promo' | 'new_stock' | 'tips' | 'harmattan'>('new_stock');
  const [marketingAudience, setMarketingAudience] = useState<'both' | 'group' | 'channel'>('both');
  const [selectedProductFocus, setSelectedProductFocus] = useState(products[0]?.id || 'pack-01');
  const [marketingDiscount, setMarketingDiscount] = useState(
    isKri ? 'Desconto di 3.000 FCFA' : 'Desconto de 3.000 FCFA'
  );
  const [generatedCampaign, setGeneratedCampaign] = useState<string>(
    isKri
      ? `📢 *AVISO NA GRUPO & KANAAL — COSMÉTICOS & DETERGENTES GB!* 🇬🇼✨\n\nNô kaba di diskarga novu stoki na armazém di Bandim! Produtus 100% garantidu ku presu amigu:\n\n🔥 *Sabom em Pó Lumin Fresh 3kg* - Só 4.500 FCFA\n🌿 *Mantega di Karité pura 250g* - Só 3.500 FCFA\n🧺 *Pakkoti Família Completu* - 13.500 FCFA\n\n🛵 *ENTREGA RÁPIDA NA BU PORTA NA BISSAU!*\n💳 Paga ku Orange Money, MTN ou Dinheru na mô.\n📞 *Pidi direto na WhatsApp:* ${WHATSAPP_DISPLAY_PHONE}\n👉 *Kanaal Ofisial:* ${WHATSAPP_CHANNEL_URL}`
      : `📢 *NOVIDADE NO GRUPO & CANAL — COSMÉTICOS & DETERGENTES GB!* 🇬🇼✨\n\nAcabou de chegar nova remessa ao nosso entreposto em Bissau! Qualidade máxima com os melhores preços em FCFA:\n\n🔥 *Sabão em Pó Concentrado Lumin Fresh 3kg* - Apenas 4.500 FCFA\n🌿 *Manteiga Pura de Karité Artesanal 250g* - Apenas 3.500 FCFA\n🧺 *Pack Completo Lar & Beleza* - 13.500 FCFA\n\n🛵 *ENTREGAS EM BISSAU E DESPACHOS PARA TODO O INTERIOR!*\n💳 Pagamento prático via Orange Money, MTN ou Dinheiro na Entrega.\n📞 *Encomende no WhatsApp:* ${WHATSAPP_DISPLAY_PHONE}\n👉 *Canal Oficial:* ${WHATSAPP_CHANNEL_URL}`
  );
  const [isMarketingLoading, setIsMarketingLoading] = useState(false);
  const [marketingError, setMarketingError] = useState<string | null>(null);
  const [copiedCampaign, setCopiedCampaign] = useState(false);
  const [publishedCampaignToast, setPublishedCampaignToast] = useState(false);

  const serializeCatalogForAI = () =>
    products.slice(0, 40).map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      priceXOF: p.priceXOF,
      volume: p.volume,
      stockQty: p.stockQty,
      inStock: p.inStock,
      description: p.description,
    }));

  const handleSaveGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUrl = draftGroupUrl.trim();
    const cleanedName = draftGroupName.trim() || 'Grupo VIP Cosméticos & Detergentes GB';

    if (cleanedUrl && !/^https:\/\/(chat\.whatsapp\.com|wa\.me)\//i.test(cleanedUrl)) {
      setGroupUrlError(
        isKri
          ? 'Link di grupo ten ki kumesa ku https://chat.whatsapp.com/...'
          : 'O link de convite deve começar por https://chat.whatsapp.com/...'
      );
      return;
    }

    setGroupUrlError(null);
    onSaveGroupConfig({
      name: cleanedName,
      inviteUrl: cleanedUrl,
      updatedAt: new Date().toISOString(),
    });
    setIsEditingGroup(false);
  };

  // Match products locally from a text query for instant offline mode
  const findMatchingProducts = (query: string): Product[] => {
    const lower = query.toLowerCase();
    const inStockProducts = products.filter((p) => p.inStock && p.stockQty > 0);
    const matches = inStockProducts.filter((p) => {
      const words = [
        p.name.kri,
        p.name.por,
        p.category,
        p.description.kri,
        p.description.por,
      ]
        .join(' ')
        .toLowerCase();
      return lower
        .split(/\s+/)
        .filter((w) => w.length >= 3)
        .some((token) => words.includes(token));
    });
    return (matches.length > 0 ? matches : inStockProducts).slice(0, 3);
  };

  const buildOfflineSalesReply = (query: string) => {
    const picks = findMatchingProducts(query);
    const listText = picks
      .map(
        (p) =>
          `✨ *${p.name[language]}* (${p.priceXOF.toLocaleString('pt-PT')} FCFA · ${p.stockQty} ${t.unitsShort})`
      )
      .join('\n');

    const groupLine = hasValidGroupUrl
      ? isKri
        ? `\n👥 *Djunta na nô Grupo di Vendas:* ${groupConfig.inviteUrl}`
        : `\n👥 *Entre no nosso Grupo de Vendas:* ${groupConfig.inviteUrl}`
      : '';

    const text = isKri
      ? `Resposta rápida (stoki atual di Cosméticos & Detergentes GB):\n\n${listText}\n\n🛵 Entrega na Bissau (1.000–1.500 FCFA) ku Orange Money, MTN ou Dinheru na mô.\n📞 WhatsApp: *${WHATSAPP_DISPLAY_PHONE}*${groupLine}`
      : `Resposta rápida com base no estoque atual da Cosméticos & Detergentes GB:\n\n${listText}\n\n🛵 Entregas em Bissau (1.000–1.500 FCFA) via Orange Money, MTN ou Dinheiro na Entrega.\n📞 WhatsApp: *${WHATSAPP_DISPLAY_PHONE}*${groupLine}`;

    return {
      text,
      ids: picks.map((p) => p.id),
    };
  };

  const buildOfflineGroupReply = () => {
    const picks = findMatchingProducts(groupCustomerMsg);
    const greeting = groupCustomerName.trim()
      ? isKri
        ? `Ola *${groupCustomerName.trim()}*! 👋`
        : `Olá *${groupCustomerName.trim()}*! 👋`
      : isKri
        ? 'Ola família di grupo! 👋'
        : 'Olá pessoal do grupo! 👋';

    const itemsText = picks
      .map(
        (p) =>
          `• *${p.name[language]}* — *${p.priceXOF.toLocaleString('pt-PT')} FCFA* (${p.stockQty} ${t.unitsShort} ${isKri ? 'na stoki' : 'em estoque'})`
      )
      .join('\n');

    const inviteSuffix =
      includeGroupInvite && hasValidGroupUrl
        ? isKri
          ? `\n🔗 Konvida amigus pa grupo: ${groupConfig.inviteUrl}`
          : `\n🔗 Partilhe o grupo: ${groupConfig.inviteUrl}`
        : '';

    const reply = isKri
      ? `${greeting}\n\nSim, nô tem disponivel oji na Cosméticos & Detergentes GB:\n${itemsText}\n\n🛵 Entrega rápida na Bissau (2 a 4 óras).\n💳 Orange Money, MTN ou Dinheru na mô.\n👉 Manda mensajen na privado *${WHATSAPP_DISPLAY_PHONE}* pa fecha entrega!${inviteSuffix}`
      : `${greeting}\n\nSim, temos disponível hoje na Cosméticos & Detergentes GB:\n${itemsText}\n\n🛵 Entregas rápidas em Bissau (2 a 4 horas).\n💳 Pagamento por Orange Money, MTN ou Dinheiro na Entrega.\n👉 Envie mensagem no privado *${WHATSAPP_DISPLAY_PHONE}* para confirmar o seu pedido!${inviteSuffix}`;

    const followUp = isKri
      ? `Ola${groupCustomerName ? ` ${groupCustomerName}` : ''}! Pa fecha bu pedidu di grupo: kual bairru di Bissau ki bu sta i bu prefiri paga ku Orange Money, MTN ou dinheru na mô?`
      : `Olá${groupCustomerName ? ` ${groupCustomerName}` : ''}! Para fechar o seu pedido do grupo: qual é o seu bairro/referência em Bissau e prefere pagar via Orange Money, MTN ou Dinheiro na Entrega?`;

    return {
      reply,
      followUp,
      items: picks.map((p) => ({ productId: p.id, quantity: 1 })),
    };
  };

  const buildOfflineCampaign = () => {
    const targetProd = products.find((p) => p.id === selectedProductFocus) || products[0];
    const name = targetProd ? targetProd.name[language] : 'Cosméticos & Detergentes GB';
    const price = targetProd ? `${targetProd.priceXOF.toLocaleString('pt-PT')} FCFA` : 'Preço Especial';
    const stockInfo = targetProd
      ? targetProd.stockQty > 0
        ? `${targetProd.stockQty} ${t.unitsShort}`
        : t.outOfStock
      : '';
    const groupLine = hasValidGroupUrl
      ? `\n👥 *${groupConfig.name}:* ${groupConfig.inviteUrl}`
      : '';

    return isKri
      ? `📢 *OFERTA ESPECIAL — COSMÉTICOS & DETERGENTES GB!* 🇬🇼✨\n\n🔥 *${name}*\n💰 *Presu:* ${price}\n📦 *Stoki:* ${stockInfo}\n🎁 *Oferta:* ${marketingDiscount}\n\n🛵 Entrega rápida na Bissau\n💳 Paga ku Orange Money, MTN ou Dinheru na mô.\n\n👉 *Pidi na WhatsApp:* ${WHATSAPP_DISPLAY_PHONE}${groupLine}\n🔗 *Kanaal Ofisial:* ${WHATSAPP_CHANNEL_URL}`
      : `📢 *NOVIDADE — COSMÉTICOS & DETERGENTES GB!* 🇬🇼✨\n\n🔥 *${name}*\n💰 *Preço:* ${price}\n📦 *Estoque disponível:* ${stockInfo}\n🎁 *Condição:* ${marketingDiscount}\n\n🛵 Entregas rápidas em Bissau\n💳 Pagamento via Orange Money, MTN ou Dinheiro na Entrega.\n\n👉 *Encomende pelo WhatsApp:* ${WHATSAPP_DISPLAY_PHONE}${groupLine}\n🔗 *Canal Oficial:* ${WHATSAPP_CHANNEL_URL}`;
  };

  const welcomeMessageTemplate = isKri
    ? `✨ *BEM-BINDU NA ${groupConfig.name.toUpperCase()}!* 🇬🇼\n\nNô grupo ofisial di *Cosméticos & Detergentes GB* pa kompras rápidas na Bissau i interior!\n\n🛍️ *Kuma ki bu ta kumpra li na grupo:*\n1. Skrebi li na grupo kuse ki bu misti (sabom, lixivia, mantega di karité, champô ou pakkoti).\n2. Nô ajenti ta konfirma presu na FCFA ku stoki na óra.\n3. Fecha entrega na WhatsApp: *${WHATSAPP_DISPLAY_PHONE}*\n\n💳 Pagamentu: Orange Money, MTN MoMo ou Dinheru na Entrega.\n📢 Kanaal di novidadis: ${WHATSAPP_CHANNEL_URL}${hasValidGroupUrl ? `\n🔗 Link di grupo: ${groupConfig.inviteUrl}` : ''}`
    : `✨ *BEM-VINDO(A) AO ${groupConfig.name.toUpperCase()}!* 🇬🇼\n\nEste é o grupo oficial de vendas da *Cosméticos & Detergentes GB* para encomendas rápidas em Bissau e províncias!\n\n🛍️ *Como comprar pelo grupo:*\n1. Escreva no grupo o produto que procura (detergentes, loções, karité, capilares ou packs).\n2. Receba a confirmação de preço em FCFA e disponibilidade imediata.\n3. Finalize a entrega no privado: *${WHATSAPP_DISPLAY_PHONE}*\n\n💳 Pagamento: Orange Money, MTN MoMo ou Dinheiro na Entrega.\n📢 Canal Oficial: ${WHATSAPP_CHANNEL_URL}${hasValidGroupUrl ? `\n🔗 Link de convite do grupo: ${groupConfig.inviteUrl}` : ''}`;

  // Group Scenarios
  const groupScenarios = isKri
    ? [
        'Kuantu ki ta kusta Pakkoti Família i entrega na Bandim?',
        'N misti 2 Sabom Lumin Fresh ku 1 Mantega di Karité pa entrega oji',
        'Kuma ki ta paga ku Orange Money ou MTN?',
        'Tem ditirjenti di 1.5L na stoki agora?',
      ]
    : [
        'Quanto custa o Pack Família e entrega em Bandim?',
        'Quero encomendar 2 Sabões Lumin Fresh e 1 Manteiga de Karité para hoje',
        'Como funciona o pagamento por Orange Money ou MTN?',
        'Ainda têm detergente líquido de 1.5L em estoque?',
      ];

  const handleGenerateGroupReply = async (presetText?: string) => {
    const textToUse = presetText ?? groupCustomerMsg;
    if (!textToUse.trim() || isGroupLoading) return;
    if (presetText) setGroupCustomerMsg(presetText);

    setIsGroupLoading(true);
    setGroupError(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const offline = buildOfflineGroupReply();
      setGroupReply(offline.reply);
      setPrivateFollowUp(offline.followUp);
      setSuggestedItems(offline.items);
      setIsGroupLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/ai/group-sales-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerMessage: textToUse,
          customerName: groupCustomerName,
          language,
          includeGroupInvite,
          catalog: serializeCatalogForAI(),
          groupConfig,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Falha ao gerar resposta para o grupo.');
      }

      if (data.groupReply) setGroupReply(data.groupReply);
      if (data.privateFollowUp) setPrivateFollowUp(data.privateFollowUp);
      if (Array.isArray(data.suggestedItems)) setSuggestedItems(data.suggestedItems);
    } catch (err: any) {
      setGroupError(err?.message || 'Erro de ligação ao Agente IA.');
    } finally {
      setIsGroupLoading(false);
    }
  };

  // Direct Sales Chat Handler
  const quickQuestions = isKri
    ? [
        'Kuma ki ta kaba ku manxa di barro vermedju?',
        'Kuse ki bon pa peli séku na ténpu di bentu séku?',
        'Kuantu ki ta kusta entrega na Bandim ou Antula?',
        'N misti un pakkoti di kaza ku poupansa',
      ]
    : [
        'Como remover nódoas difíceis de terra vermelha?',
        'O que usar para pele ressecada no harmatão?',
        'Qual o valor e prazo de entrega em Bandim?',
        'Recomenda um kit familiar económico para limpeza e beleza',
      ];

  const handleSendSalesMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isSalesLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: 'Agora',
    };

    setSalesMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInputQuery('');
    setSalesError(null);
    setIsSalesLoading(true);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const offline = buildOfflineSalesReply(textToSend);
      setSalesMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'agent',
          text: offline.text,
          timestamp: 'Agora (Offline)',
          recommendedProductIds: offline.ids,
        },
      ]);
      setIsSalesLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/ai/sales-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          language,
          catalog: serializeCatalogForAI(),
          groupConfig,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Falha na resposta do Agente IA.');
      }

      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'agent',
        text: data.reply,
        timestamp: 'Agora',
        recommendedProductIds: data.recommendedProducts || [],
      };

      setSalesMessages((prev) => [...prev, agentMsg]);
    } catch (err: any) {
      setSalesError({
        message: err?.message || 'Não foi possível obter resposta do servidor.',
        lastQuery: textToSend,
      });
    } finally {
      setIsSalesLoading(false);
    }
  };

  // Marketing Campaign Handler
  const handleGenerateMarketing = async () => {
    setIsMarketingLoading(true);
    setMarketingError(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setGeneratedCampaign(buildOfflineCampaign());
      setIsMarketingLoading(false);
      return;
    }

    try {
      const targetProd = products.find((p) => p.id === selectedProductFocus);
      const prodName = targetProd ? targetProd.name[language] : '';

      const response = await fetch('/api/ai/marketing-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: marketingTopic,
          targetProduct: prodName,
          targetAudience: marketingAudience,
          language,
          discount: marketingDiscount,
          catalog: serializeCatalogForAI(),
          groupConfig,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Falha ao gerar campanha.');
      }
      if (data.campaignText) {
        setGeneratedCampaign(data.campaignText);
      }
    } catch (err: any) {
      setMarketingError(err?.message || 'Erro ao contactar o gerador IA.');
    } finally {
      setIsMarketingLoading(false);
    }
  };

  const handlePublishGeneratedToFeed = () => {
    if (!onPublishChannelPost || !generatedCampaign.trim()) return;
    const prod = products.find((p) => p.id === selectedProductFocus);
    onPublishChannelPost({
      id: `ai-post-${Date.now()}`,
      date: isKri ? 'Agora mesmu' : 'Agora mesmo',
      title: {
        kri: prod ? `DESTAQUI: ${prod.name.kri}` : 'NOVU ANÚNSIU DI VENDAS',
        por: prod ? `DESTAQUE: ${prod.name.por}` : 'NOVA CAMPANHA DE VENDAS',
      },
      message: {
        kri: generatedCampaign.slice(0, 260),
        por: generatedCampaign.slice(0, 260),
      },
      badge: {
        kri: marketingAudience === 'group' ? 'Grupo WhatsApp' : 'Kanaal & Grupo',
        por: marketingAudience === 'group' ? 'Grupo WhatsApp' : 'Canal & Grupo',
      },
      likes: 1,
      productId: prod?.id,
    });
    setPublishedCampaignToast(true);
    setTimeout(() => setPublishedCampaignToast(false), 3000);
  };

  const handleCopyText = (text: string, setter: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2800);
  };

  const suggestedTotalXOF = suggestedItems.reduce((sum, item) => {
    const prod = products.find((p) => p.id === item.productId);
    return sum + (prod ? prod.priceXOF * item.quantity : 0);
  }, 0);

  return (
    <section id="agente-ia-vendas" className="py-16 sm:py-20 bg-stone-900 text-white border-y border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header + Mode Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 tracking-wider uppercase">
              <Bot className="w-4 h-4" />
              <span>
                {isKri
                  ? 'AJENTI IA DI VENDAS · GRUPO & KANAAL WHATSAPP'
                  : 'AGENTE IA DE VENDAS · LIGAÇÃO AO GRUPO WHATSAPP'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-white tracking-tight">
              {isKri
                ? 'Vendas ku IA na Bu Grupo di WhatsApp'
                : 'Agente IA de Vendas para o Seu Grupo WhatsApp'}
            </h2>
            <p className="text-sm sm:text-base text-stone-300">
              {isKri
                ? 'Liga bu link di grupo di WhatsApp, respondi mensajens di klientis ku stoki i presu atual na FCFA i fecha pedidus direto.'
                : 'Ligue o seu Grupo do WhatsApp assim que o criar. O agente consulta o estoque real, gera respostas imediatas para os membros e fecha pedidos em FCFA.'}
            </p>
          </div>

          {/* 3 Mode Switcher Tabs */}
          <div className="flex flex-wrap items-center p-1 bg-stone-800 rounded-xl border border-stone-700 shrink-0 gap-1">
            <button
              onClick={() => setActiveTab('group')}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'group'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>{isKri ? 'Vendi na Grupo' : 'Grupo WhatsApp'}</span>
            </button>

            <button
              onClick={() => setActiveTab('sales')}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'sales'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isKri ? 'Chat Vendedor IA' : 'Chat Vendedor IA'}</span>
            </button>

            <button
              onClick={() => setActiveTab('marketing')}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'marketing'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <Megaphone className="w-4 h-4" />
              <span>{isKri ? 'Campanhas' : 'Campanhas'}</span>
            </button>
          </div>
        </div>

        {/* WhatsApp Group Link Configuration Card */}
        <div className="rounded-2xl bg-stone-800/80 border border-stone-700 p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  hasValidGroupUrl
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                    : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                }`}
              >
                <Users className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    {hasValidGroupUrl
                      ? groupConfig.name
                      : isKri
                        ? 'Liga Bu Grupo di WhatsApp (Novu)'
                        : 'Ligar Novo Grupo do WhatsApp à Loja'}
                  </h3>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                      hasValidGroupUrl
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                        : 'bg-amber-950/70 text-amber-300 border border-amber-700/60'
                    }`}
                  >
                    {hasValidGroupUrl
                      ? isKri
                        ? 'Grupo Ligadu'
                        : 'Grupo Ligado'
                      : isKri
                        ? 'Falta Link di Grupo'
                        : 'Aguardando Link de Convite'}
                  </span>
                </div>
                <p className="text-xs text-stone-300 max-w-2xl">
                  {hasValidGroupUrl ? (
                    <span className="font-mono text-emerald-300 break-all">{groupConfig.inviteUrl}</span>
                  ) : isKri ? (
                    'Kria bu grupo na WhatsApp, kopia "Link di konviti" (https://chat.whatsapp.com/...) i kola li pa Ajenti IA manda klientis direto pa bu grupo.'
                  ) : (
                    'Crie o seu grupo no WhatsApp, toque em "Convidar via link" e cole aqui (https://chat.whatsapp.com/...) para o Agente IA integrar o grupo automaticamente nas vendas.'
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {hasValidGroupUrl && (
                <>
                  <a
                    href={groupConfig.inviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{isKri ? 'Abri Grupo' : 'Abrir Grupo'}</span>
                  </a>
                  <button
                    onClick={() => handleCopyText(groupConfig.inviteUrl, setCopiedGroupUrl)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-900 hover:bg-stone-700 text-stone-200 border border-stone-600 text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {copiedGroupUrl ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedGroupUrl ? (isKri ? 'Kopiadu!' : 'Copiado!') : isKri ? 'Kopia Link' : 'Copiar Convite'}</span>
                  </button>
                </>
              )}

              <button
                onClick={() => {
                  setDraftGroupName(groupConfig.name);
                  setDraftGroupUrl(groupConfig.inviteUrl);
                  setGroupUrlError(null);
                  setIsEditingGroup((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-900 hover:bg-stone-700 text-white border border-stone-600 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {isEditingGroup
                    ? isKri
                      ? 'Fidja'
                      : 'Fechar'
                    : hasValidGroupUrl
                      ? isKri
                        ? 'Muda Link'
                        : 'Editar Ligação'
                      : isKri
                        ? 'Kola Link di Grupo'
                        : 'Ligar Link do Grupo'}
                </span>
              </button>
            </div>
          </div>

          {/* Inline Group Configuration Form */}
          {isEditingGroup && (
            <form
              onSubmit={handleSaveGroupSubmit}
              className="mt-5 pt-5 border-t border-stone-700 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
            >
              <div className="md:col-span-4 space-y-1">
                <label className="block text-xs font-semibold text-stone-300">
                  {isKri ? 'Nomi di Grupo WhatsApp' : 'Nome do Grupo do WhatsApp'}
                </label>
                <input
                  type="text"
                  value={draftGroupName}
                  onChange={(e) => setDraftGroupName(e.target.value)}
                  placeholder="Ex: Clientes Cosméticos & Detergentes GB"
                  className="w-full text-xs px-3 py-2.5 bg-stone-900 border border-stone-600 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="md:col-span-6 space-y-1">
                <label className="block text-xs font-semibold text-stone-300">
                  {isKri ? 'Link di Konviti (https://chat.whatsapp.com/...)' : 'Link de Convite do Grupo (https://chat.whatsapp.com/...)'}
                </label>
                <input
                  type="url"
                  value={draftGroupUrl}
                  onChange={(e) => {
                    setDraftGroupUrl(e.target.value);
                    setGroupUrlError(null);
                  }}
                  placeholder="https://chat.whatsapp.com/..."
                  className="w-full text-xs px-3 py-2.5 bg-stone-900 border border-stone-600 rounded-lg text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="md:col-span-2 flex gap-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  {isKri ? 'Guarda' : 'Guardar'}
                </button>
              </div>

              {groupUrlError && (
                <div className="md:col-span-12 text-xs text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{groupUrlError}</span>
                </div>
              )}
            </form>
          )}
        </div>

        {/* TAB 1: WHATSAPP GROUP SALES RESPONDER */}
        {activeTab === 'group' && (
          <div className="bg-stone-800/90 rounded-2xl border border-stone-700 p-5 sm:p-8 space-y-6 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Customer Inquiry Input */}
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <h3 className="text-lg font-serif font-bold text-white">
                    {isKri ? 'Respondi Klienti di Grupo & Fecha Venda' : 'Atender Mensagem do Grupo & Fechar Venda'}
                  </h3>
                  <p className="text-xs text-stone-400 mt-1">
                    {isKri
                      ? 'Kola mensajen ki klienti manda na grupo di WhatsApp. IA ta responde ku presu na FCFA, stoki real i mensajen di fecho.'
                      : 'Cole uma pergunta ou pedido de um membro do seu Grupo WhatsApp. O agente gera a resposta exata com preços em FCFA, estoque real e prepara o carrinho.'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    {isKri ? 'Nomi di Klienti na Grupo (opsional)' : 'Nome do Cliente no Grupo (opcional)'}
                  </label>
                  <input
                    type="text"
                    value={groupCustomerName}
                    onChange={(e) => setGroupCustomerName(e.target.value)}
                    placeholder={isKri ? 'Ex: Mariama ou Bacar' : 'Ex: Mariama ou Bacar'}
                    className="w-full text-xs px-3.5 py-2.5 bg-stone-900 border border-stone-700 rounded-lg text-white placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    {isKri ? 'Mensajen ou Pedidu di Grupo *' : 'Mensagem ou Pedido do Cliente no Grupo *'}
                  </label>
                  <textarea
                    rows={4}
                    value={groupCustomerMsg}
                    onChange={(e) => setGroupCustomerMsg(e.target.value)}
                    placeholder={
                      isKri
                        ? 'Ex: "Kuantu ki ta kusta 2 Sabom Lumin Fresh i entregas pa Bandim?"'
                        : 'Ex: "Quero saber o preço do Pack Família e se entregam hoje em Bandim!"'
                    }
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-stone-900 border border-stone-700 rounded-lg text-white placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                {/* Quick Group Scenarios */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                    {isKri ? 'Ezemplus di grupo (klika pa testa):' : 'Exemplos reais de grupo (clique para testar):'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {groupScenarios.map((scenario, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleGenerateGroupReply(scenario)}
                        className="text-left text-[11px] px-2.5 py-1.5 bg-stone-900 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700 rounded-lg transition-colors cursor-pointer"
                      >
                        {scenario}
                      </button>
                    ))}
                  </div>
                </div>

                {hasValidGroupUrl && (
                  <label className="inline-flex items-center gap-2 text-xs text-stone-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeGroupInvite}
                      onChange={(e) => setIncludeGroupInvite(e.target.checked)}
                      className="rounded border-stone-600 bg-stone-900 text-emerald-500 focus:ring-emerald-500"
                    />
                    <span>
                      {isKri ? 'Mete link di konviti di grupo na resposta' : 'Incluir link de convite do grupo na resposta'}
                    </span>
                  </label>
                )}

                <button
                  type="button"
                  onClick={() => handleGenerateGroupReply()}
                  disabled={!groupCustomerMsg.trim() || isGroupLoading}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                >
                  <Sparkles className={`w-4 h-4 ${isGroupLoading ? 'animate-spin' : ''}`} />
                  <span>
                    {isGroupLoading
                      ? isKri
                        ? 'Ajenti sta ta pripara resposta...'
                        : 'A gerar resposta de venda...'
                      : isKri
                        ? 'Gera Resposta di Venda pa Grupo'
                        : 'Gerar Resposta de Venda IA'}
                  </span>
                </button>

                {groupError && (
                  <div className="p-3 bg-rose-950/60 border border-rose-700/70 rounded-xl text-xs text-rose-200 space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{groupError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const offline = buildOfflineGroupReply();
                        setGroupReply(offline.reply);
                        setPrivateFollowUp(offline.followUp);
                        setSuggestedItems(offline.items);
                        setGroupError(null);
                      }}
                      className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-white rounded-lg text-[11px] font-semibold border border-stone-600 cursor-pointer"
                    >
                      {isKri ? 'Uza resposta rápida ku stoki atual' : 'Gerar resposta local com estoque atual'}
                    </button>
                  </div>
                )}

                {/* Collapsible Welcome Pin Script for New Group */}
                <div className="pt-2 border-t border-stone-700">
                  <button
                    type="button"
                    onClick={() => setShowWelcomeScript((v) => !v)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer py-1"
                  >
                    <span>
                      {isKri
                        ? 'Mensajen di Boas-Bindas pa bu Novu Grupo'
                        : 'Texto de Boas-Vindas para fixar no seu Novo Grupo'}
                    </span>
                    {showWelcomeScript ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  {showWelcomeScript && (
                    <div className="mt-2 p-3 bg-stone-950 rounded-xl border border-stone-700 space-y-2">
                      <pre className="text-[11px] text-stone-200 whitespace-pre-wrap font-sans leading-relaxed max-h-44 overflow-y-auto">
                        {welcomeMessageTemplate}
                      </pre>
                      <button
                        type="button"
                        onClick={() => handleCopyText(welcomeMessageTemplate, setCopiedWelcome)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-white text-[11px] font-semibold rounded-lg border border-stone-600 cursor-pointer"
                      >
                        {copiedWelcome ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {copiedWelcome
                            ? isKri
                              ? 'Kopiadu!'
                              : 'Copiado!'
                            : isKri
                              ? 'Kopia Mensajen di Boas-Bindas'
                              : 'Copiar Boas-Vindas'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Generated Group Response + Quick Order Builder */}
              <div className="lg:col-span-7 space-y-5">
                {/* Box 1: Group Reply Preview */}
                <div className="p-5 bg-stone-950 rounded-2xl border border-stone-700/80 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-400 uppercase tracking-wider">
                      {isKri ? 'Resposta Pronta pa Kola na Grupo' : 'Resposta Pronta para o Grupo WhatsApp'}
                    </span>
                    <span className="text-[11px] text-stone-400">
                      {hasValidGroupUrl ? groupConfig.name : 'Cosméticos & Detergentes GB'}
                    </span>
                  </div>

                  <div className="bg-emerald-950/60 p-4 rounded-xl border border-emerald-700/50 text-xs sm:text-sm text-stone-100 whitespace-pre-line leading-relaxed">
                    {groupReply}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopyText(groupReply, setCopiedGroupReply)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold rounded-lg border border-stone-600 cursor-pointer"
                    >
                      {copiedGroupReply ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedGroupReply
                          ? isKri
                            ? 'Kopiadu!'
                            : 'Copiado!'
                          : isKri
                            ? 'Kopia pa Grupo'
                            : 'Copiar para o Grupo'}
                      </span>
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(groupReply)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{isKri ? 'Partilha no WhatsApp' : 'Enviar no WhatsApp'}</span>
                    </a>

                    {hasValidGroupUrl && (
                      <a
                        href={groupConfig.inviteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-emerald-400 text-xs font-semibold rounded-lg border border-stone-600"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{isKri ? 'Abri Grupo' : 'Abrir Grupo'}</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Box 2: Detected Products & One-Click Cart Checkout */}
                {suggestedItems.length > 0 && (
                  <div className="p-4 bg-stone-900/90 rounded-2xl border border-stone-700 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-emerald-400" />
                        <span>
                          {isKri
                            ? 'Produtus Detetadu pa Pedidu'
                            : 'Produtos Identificados para Fechar Encomenda'}
                        </span>
                      </span>
                      <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                        Total: {suggestedTotalXOF.toLocaleString('pt-PT')} FCFA
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {suggestedItems.map((item) => {
                        const prod = products.find((p) => p.id === item.productId);
                        if (!prod) return null;
                        const outOfStock = prod.stockQty <= 0 || !prod.inStock;
                        return (
                          <div
                            key={prod.id}
                            className="flex items-center justify-between gap-2 p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-white truncate">
                                {item.quantity}x {prod.name[language]}
                              </div>
                              <div className="text-[11px] text-stone-400 font-mono tabular-nums">
                                {(prod.priceXOF * item.quantity).toLocaleString('pt-PT')} FCFA · {prod.stockQty}{' '}
                                {t.unitsShort}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={outOfStock}
                              onClick={() => onAddToCart(prod, item.quantity)}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-stone-700 disabled:text-stone-400 text-white rounded-lg text-[11px] font-semibold shrink-0 cursor-pointer"
                            >
                              {outOfStock ? t.outOfStock : isKri ? '+ Karrinhu' : '+ Carrinho'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Box 3: 1-on-1 Private Closing Message */}
                <div className="p-4 bg-stone-800/70 rounded-xl border border-stone-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold text-stone-300 uppercase tracking-wider">
                      {isKri ? 'Mensajen Privadu pa Fecha Entrega:' : 'Mensagem Privada para Fechar Entrega:'}
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">{privateFollowUp}</p>
                  </div>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(privateFollowUp)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-stone-900 hover:bg-stone-700 text-emerald-400 border border-stone-600 text-xs font-semibold rounded-lg shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isKri ? 'Manda na Privado' : 'Enviar no Privado'}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DIRECT AI SALES AGENT CHAT */}
        {activeTab === 'sales' && (
          <div className="bg-stone-800/90 rounded-2xl border border-stone-700 overflow-hidden shadow-xl">
            {/* Sales Chat Header */}
            <div className="p-4 sm:p-5 bg-stone-800 border-b border-stone-700 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {isKri
                      ? 'Konsultor di Vendas — Cosméticos & Detergentes GB'
                      : 'Consultor de Vendas — Cosméticos & Detergentes GB'}
                  </h3>
                  <div className="text-xs text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {isKri
                        ? 'Ligadu ku stoki real & WhatsApp'
                        : 'Conectado ao estoque em tempo real & WhatsApp'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {hasValidGroupUrl && (
                  <a
                    href={groupConfig.inviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-700 text-emerald-400 text-xs font-semibold rounded-lg border border-stone-600 transition-colors"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>{isKri ? 'Grupo WhatsApp' : 'Grupo de Vendas'}</span>
                  </a>
                )}

                <a
                  href={`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
                    isKri
                      ? 'Ola! N misti atendmentu direto pa WhatsApp.'
                      : 'Olá! Gostaria de atendimento comercial direto via WhatsApp.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp: {WHATSAPP_DISPLAY_PHONE}</span>
                </a>

                <a
                  href={WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-stone-400 hover:text-emerald-400 flex items-center gap-1"
                >
                  <span>{isKri ? 'Kanaal' : 'Canal'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Chat Messages Body */}
            <div className="p-4 sm:p-6 space-y-4 max-h-[460px] overflow-y-auto bg-stone-900/60">
              {salesMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-emerald-700 text-white rounded-br-none'
                        : 'bg-stone-800 text-stone-100 border border-stone-700 rounded-bl-none'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>

                    {/* Copy reply straight to WhatsApp Group */}
                    {msg.sender === 'agent' && (
                      <div className="mt-2.5 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(msg.text);
                            setCopiedMsgId(msg.id);
                            setTimeout(() => setCopiedMsgId(null), 2500);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-emerald-400 cursor-pointer"
                        >
                          {copiedMsgId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>
                            {copiedMsgId === msg.id
                              ? isKri
                                ? 'Kopiadu!'
                                : 'Copiado!'
                              : isKri
                                ? 'Kopia pa Grupo'
                                : 'Copiar p/ Grupo'}
                          </span>
                        </button>
                      </div>
                    )}

                    {/* Recommended products attached to response */}
                    {msg.recommendedProductIds && msg.recommendedProductIds.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-stone-700/60 space-y-2">
                        <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                          {isKri ? 'Produtus Rekomendadus:' : 'Produtos em Destaque:'}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {msg.recommendedProductIds.map((pId) => {
                            const prod = products.find((p) => p.id === pId);
                            if (!prod) return null;
                            const outOfStock = prod.stockQty <= 0 || !prod.inStock;
                            return (
                              <div
                                key={pId}
                                className="flex items-center justify-between gap-2 p-2 bg-stone-900/70 rounded-lg border border-stone-700 text-xs"
                              >
                                <span className="font-medium text-stone-200 truncate">
                                  {prod.name[language]}
                                </span>
                                <button
                                  onClick={() => onAddToCart(prod)}
                                  disabled={outOfStock}
                                  className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-stone-700 disabled:text-stone-400 text-white rounded text-[11px] font-semibold shrink-0 cursor-pointer flex items-center gap-1"
                                >
                                  <ShoppingBag className="w-3 h-3" />
                                  <span>{prod.priceXOF.toLocaleString('pt-PT')} FCFA</span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-stone-500 mt-1 px-1">{msg.timestamp}</span>
                </div>
              ))}

              {isSalesLoading && (
                <div className="flex items-center gap-2 text-xs text-stone-400 bg-stone-800 p-3 rounded-xl border border-stone-700 w-fit">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  <span>{isKri ? 'Ajenti sta ta skrebi resposta...' : 'O agente está a redigir a resposta...'}</span>
                </div>
              )}

              {salesError && (
                <div className="p-3 bg-rose-950/60 border border-rose-700/70 rounded-xl text-xs text-rose-200 space-y-2 max-w-xl">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{salesError.message}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const offline = buildOfflineSalesReply(salesError.lastQuery);
                      setSalesMessages((prev) => [
                        ...prev,
                        {
                          id: (Date.now() + 1).toString(),
                          sender: 'agent',
                          text: offline.text,
                          timestamp: 'Agora (Local)',
                          recommendedProductIds: offline.ids,
                        },
                      ]);
                      setSalesError(null);
                    }}
                    className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-white rounded-lg text-[11px] font-semibold border border-stone-600 cursor-pointer"
                  >
                    {isKri ? 'Uza resposta rápida ku stoki atual' : 'Gerar resposta local com estoque atual'}
                  </button>
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="p-3 bg-stone-800/70 border-t border-stone-800 overflow-x-auto flex items-center gap-2">
              <span className="text-xs text-stone-400 shrink-0 font-medium">
                {isKri ? 'Perguntas fásil:' : 'Perguntas rápidas:'}
              </span>
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendSalesMessage(q)}
                  className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white rounded-lg text-xs whitespace-nowrap border border-stone-700 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Chat Input Bar */}
            <div className="p-4 bg-stone-800 border-t border-stone-700 flex items-center gap-3">
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendSalesMessage()}
                placeholder={
                  isKri
                    ? 'Punta sobri produtus, stoki na FCFA ou entregas na Bissau...'
                    : 'Pergunte sobre produtos, estoque em FCFA ou entregas em Bissau...'
                }
                className="flex-1 bg-stone-900 border border-stone-700 rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <button
                onClick={() => handleSendSalesMessage()}
                disabled={!inputQuery.trim() || isSalesLoading}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{isKri ? 'Manda' : 'Enviar'}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: AI WHATSAPP GROUP & CHANNEL MARKETING GENERATOR */}
        {activeTab === 'marketing' && (
          <div className="bg-stone-800/90 rounded-2xl border border-stone-700 p-6 sm:p-8 space-y-8 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Marketing Controls Column */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <h3 className="text-lg font-serif font-bold text-white mb-1">
                    {isKri ? 'Kria Campanha pa Grupo & Kanaal' : 'Gerar Campanha para Grupo & Canal'}
                  </h3>
                  <p className="text-xs text-stone-400">
                    {isKri
                      ? 'Skodji o tipu di publicason i o ajenti na gera un mensajen pronta ku presu, stoki i link di grupo.'
                      : 'Configure o destino e gere um anúncio pronto para o seu Grupo e Canal do WhatsApp.'}
                  </p>
                </div>

                {/* Target Audience */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-stone-300">
                    {isKri ? 'Undi ki bu misti manda:' : 'Destino da Campanha:'}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    {[
                      { id: 'both', label: isKri ? 'Grupo + Kanaal' : 'Grupo + Canal' },
                      { id: 'group', label: isKri ? 'Só Grupo' : 'Só Grupo' },
                      { id: 'channel', label: isKri ? 'Só Kanaal' : 'Só Canal' },
                    ].map((aud) => (
                      <button
                        key={aud.id}
                        type="button"
                        onClick={() => setMarketingAudience(aud.id as 'both' | 'group' | 'channel')}
                        className={`py-2 px-2.5 rounded-lg border font-semibold transition-all cursor-pointer ${
                          marketingAudience === aud.id
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-700'
                        }`}
                      >
                        {aud.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Campaign Topic */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-stone-300">
                    {isKri ? 'Tipu di Mensajen:' : 'Tipo de Publicação:'}
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      onClick={() => setMarketingTopic('new_stock')}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        marketingTopic === 'new_stock'
                          ? 'bg-emerald-600 text-white border-emerald-500 font-semibold'
                          : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-700'
                      }`}
                    >
                      📦 {isKri ? 'Novu Stoki / Carga' : 'Nova Remessa'}
                    </button>
                    <button
                      onClick={() => setMarketingTopic('promo')}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        marketingTopic === 'promo'
                          ? 'bg-emerald-600 text-white border-emerald-500 font-semibold'
                          : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-700'
                      }`}
                    >
                      🔥 {isKri ? 'Promoçon di Grupo' : 'Promoção Especial'}
                    </button>
                    <button
                      onClick={() => setMarketingTopic('harmattan')}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        marketingTopic === 'harmattan'
                          ? 'bg-emerald-600 text-white border-emerald-500 font-semibold'
                          : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-700'
                      }`}
                    >
                      💨 {isKri ? 'Bentu Séku / Harmatã' : 'Especial Harmatão'}
                    </button>
                    <button
                      onClick={() => setMarketingTopic('tips')}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        marketingTopic === 'tips'
                          ? 'bg-emerald-600 text-white border-emerald-500 font-semibold'
                          : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-700'
                      }`}
                    >
                      💡 {isKri ? 'Dika di Kaza & Peli' : 'Dica Prática'}
                    </button>
                  </div>
                </div>

                {/* Target Product */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-stone-300">
                    {isKri ? 'Produtu na Destaqui:' : 'Produto em Destaque:'}
                  </label>
                  <select
                    value={selectedProductFocus}
                    onChange={(e) => setSelectedProductFocus(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 bg-stone-900 border border-stone-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                  >
                    {products.map((prod) => (
                      <option key={prod.id} value={prod.id}>
                        {prod.name[language]} ({prod.priceXOF.toLocaleString('pt-PT')} FCFA · {prod.stockQty} {t.unitsShort})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Promo Incentive / Discount */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-stone-300">
                    {isKri ? 'Incentivu ou Oferta:' : 'Incentivo / Oferta:'}
                  </label>
                  <input
                    type="text"
                    value={marketingDiscount}
                    onChange={(e) => setMarketingDiscount(e.target.value)}
                    placeholder="Ex: Entrega grátis em Bissau / Poupança de 3.000 FCFA"
                    className="w-full text-xs px-3 py-2 bg-stone-900 border border-stone-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <button
                  onClick={handleGenerateMarketing}
                  disabled={isMarketingLoading}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                >
                  <Sparkles className={`w-4 h-4 ${isMarketingLoading ? 'animate-spin' : ''}`} />
                  <span>
                    {isMarketingLoading
                      ? isKri
                        ? 'Ta kria mensajen...'
                        : 'A gerar campanha...'
                      : isKri
                        ? 'Gera Nova Publicaçon'
                        : 'Gerar Campanha com IA'}
                  </span>
                </button>

                {marketingError && (
                  <div className="p-3 bg-rose-950/60 border border-rose-700/70 rounded-xl text-xs text-rose-200 space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{marketingError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setGeneratedCampaign(buildOfflineCampaign());
                        setMarketingError(null);
                      }}
                      className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-white rounded-lg text-[11px] font-semibold border border-stone-600 cursor-pointer"
                    >
                      {isKri ? 'Uza modelu lokal ku stoki atual' : 'Gerar modelo local com estoque atual'}
                    </button>
                  </div>
                )}
              </div>

              {/* Marketing Preview & Broadcast Actions Column */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span className="font-semibold text-stone-300">
                    {isKri ? 'Pré-visualisaçon no WhatsApp:' : 'Pré-visualização para Grupo & Canal WhatsApp:'}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400">
                    WhatsApp: {WHATSAPP_DISPLAY_PHONE}
                  </span>
                </div>

                {/* WhatsApp Chat Bubble Display */}
                <div className="p-5 bg-stone-950 rounded-2xl border border-stone-700/80 space-y-4 font-sans relative">
                  <div className="bg-emerald-950/60 p-4 rounded-xl border border-emerald-700/50 text-xs sm:text-sm text-stone-100 whitespace-pre-line leading-relaxed selection:bg-emerald-600">
                    {generatedCampaign}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => handleCopyText(generatedCampaign, setCopiedCampaign)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold rounded-lg border border-stone-700 transition-colors cursor-pointer"
                      >
                        {copiedCampaign ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {copiedCampaign
                            ? isKri
                              ? 'Kopiadu!'
                              : 'Copiado!'
                            : isKri
                              ? 'Kopia Mensajen'
                              : 'Copiar Texto'}
                        </span>
                      </button>

                      {onPublishChannelPost && (
                        <button
                          type="button"
                          onClick={handlePublishGeneratedToFeed}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-emerald-400 text-xs font-semibold rounded-lg border border-stone-700 cursor-pointer"
                        >
                          {publishedCampaignToast ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Megaphone className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {publishedCampaignToast
                              ? isKri
                                ? 'Publicadu na Loja!'
                                : 'Publicado no Feed!'
                              : isKri
                                ? 'Publica na Feed'
                                : 'Publicar no Feed'}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(generatedCampaign)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{isKri ? 'Manda no WhatsApp' : 'Enviar no WhatsApp'}</span>
                      </a>

                      {hasValidGroupUrl && (
                        <a
                          href={groupConfig.inviteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-emerald-400 text-xs font-semibold rounded-lg border border-stone-700"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>{isKri ? 'Abri Grupo' : 'Abrir Grupo'}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Growth Strategy Advice */}
                <div className="p-4 bg-stone-800/60 rounded-xl border border-stone-700/60 text-xs text-stone-300 space-y-1.5">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {isKri
                        ? 'Estratéjia di Vendas pa Grupo na Guiné-Bissau:'
                        : 'Estratégia de Vendas para Grupo na Guiné-Bissau:'}
                    </span>
                  </div>
                  <p className="leading-relaxed text-stone-400">
                    {isKri
                      ? 'Publica novu stoki 1 a 2 bes pa dia na grupo (08:30 i 17:00) i usa tab "Vendi na Grupo" pa responde kada klienti na óra ku presu na FCFA i link di entrega.'
                      : 'Publique atualizações de estoque 1 a 2 vezes por dia no seu grupo (08h30 e 17h00) e utilize o separador "Grupo WhatsApp" para responder rapidamente a cada cliente com cálculo em FCFA.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
