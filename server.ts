import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '1mb' }));

// Initialize Google Gen AI client with required User-Agent header
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const MODEL_ID = 'gemini-4-hydrogen';
const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029Vb7tU7l3QxRuOJ6MqV0y';
const WHATSAPP_DISPLAY_PHONE = '+245 955 519 558';

interface CatalogProductInput {
  id: string;
  name: { kri: string; por: string };
  category: string;
  priceXOF: number;
  volume?: string;
  stockQty?: number;
  inStock?: boolean;
  description?: { kri: string; por: string };
}

interface GroupConfigInput {
  name?: string;
  inviteUrl?: string;
}

const DEFAULT_CATALOG_CONTEXT = `
CATÁLOGO PADRÃO (COSMÉTICOS & DETERGENTES GB - GUINÉ-BISSAU):
- [det-01] Detergente Líquido Perfumado "Brilho Bissau" 1.5L — 2.500 FCFA
- [det-02] Sabão em Pó Concentrado "Lumin Fresh" 3kg — 4.500 FCFA
- [det-03] Lixívia & Cloro Desinfetante "Sanex Bissau" 1L — 1.500 FCFA
- [cos-01] Loção Corporal Manteiga de Karité Pura & Argan "Oraina" 400ml — 5.000 FCFA
- [cos-02] Manteiga Pura de Karité Artesanal dos Bijagós 250g — 3.500 FCFA
- [cab-01] Duo Champô Nutritivo & Máscara Capilar "Aura Botânica" — 7.000 FCFA
- [cab-02] Óleo Reparador de Rícino & Karité 150ml — 3.800 FCFA
- [pack-01] Pack Completo Família "Lar Impecável & Beleza Bijagós" — 13.500 FCFA
`;

const LOGISTICS_CONTEXT = `
LOGÍSTICA & ENTREGA NA GUINÉ-BISSAU (Cosméticos & Detergentes GB):
- Moeda: FCFA (Franco CFA - XOF)
- Atendimento & Encomendas WhatsApp: ${WHATSAPP_DISPLAY_PHONE} (955 519 558)
- Canal Oficial do WhatsApp: ${WHATSAPP_CHANNEL_URL}
- Bissau Central (Praça, Bissau Velho, Missira): 1.000 FCFA (Grátis acima de 20.000 FCFA)
- Bairros (Bandim, Chão de Papel, Belém, Cuntum, Luanda): 1.000 FCFA (2 a 4 horas)
- Periferia (Antula, Plack, Santa Luzia, Sintra, Aeroporto): 1.500 FCFA (3 a 5 horas)
- Subúrbios (Safim, Nhacra, Prabis, Biombo): 2.500 FCFA (mesmo dia)
- Interior (Bafatá, Gabú, Canchungo, Mansôa, Buba, Bijagós): 3.500 FCFA (24h via transporte regular)
- Pagamentos aceites: Orange Money Guiné-Bissau, MTN MoMo, Dinheiro na Entrega (Cash) ou Transferência Bancária (BAO/BDU).
`;

function buildDynamicCatalogContext(catalog?: CatalogProductInput[]): string {
  if (!Array.isArray(catalog) || catalog.length === 0) {
    return DEFAULT_CATALOG_CONTEXT;
  }
  const lines = catalog.slice(0, 40).map((p) => {
    const qty = typeof p.stockQty === 'number' ? p.stockQty : p.inStock === false ? 0 : 10;
    const stockNote = qty > 0 ? `${qty} unidades em estoque` : 'ESGOTADO no momento';
    const desc = p.description?.por ? ` | ${p.description.por.slice(0, 120)}` : '';
    return `- [${p.id}] ${p.name?.por || p.name?.kri || p.id} (${p.volume || 'Unidade'}) — ${p.priceXOF} FCFA (${stockNote})${desc}`;
  });
  return `CATÁLOGO ATUAL EM TEMPO REAL (COSMÉTICOS & DETERGENTES GB):\n${lines.join('\n')}`;
}

function buildGroupContext(groupConfig?: GroupConfigInput): string {
  const safeUrl =
    groupConfig?.inviteUrl && /^https:\/\/(chat\.whatsapp\.com|wa\.me)\//i.test(groupConfig.inviteUrl.trim())
      ? groupConfig.inviteUrl.trim()
      : '';
  const safeName = (groupConfig?.name || 'Grupo VIP Cosméticos & Detergentes GB').trim().slice(0, 80);

  if (safeUrl) {
    return `GRUPO DE VENDAS WHATSAPP LIGADO: "${safeName}"\nLink de convite oficial do Grupo: ${safeUrl}`;
  }
  return `GRUPO DE VENDAS WHATSAPP: O lojista está a preparar o novo grupo de vendas da loja "${safeName}" (quando enviar convite, incentivar os clientes a entrarem e encomendarem pelo WhatsApp ${WHATSAPP_DISPLAY_PHONE}).`;
}

function formatGeminiError(err: any): { status: number; message: string } {
  const raw = String(err?.message || err || '');
  if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
    return {
      status: 503,
      message:
        'O serviço de IA está com procura elevada neste momento. Pode tentar novamente em segundos ou usar a resposta local com o estoque atual.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Limite temporário de pedidos atingido. Aguarde alguns instantes e tente novamente.',
    };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Verifique a chave GEMINI_API_KEY nas definições (Settings > Secrets).',
    };
  }
  return {
    status: 502,
    message: 'Não foi possível contactar o Agente IA neste momento.',
  };
}

async function generateWithRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    const msg = String(err?.message || '');
    const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429');
    if (retries > 0 && isTransient) {
      await new Promise((r) => setTimeout(r, 800));
      return generateWithRetry(fn, retries - 1);
    }
    throw err;
  }
}

// 1. API: AI Sales Agent (Vendas diretas + Ligação ao Grupo WhatsApp)
app.post('/api/ai/sales-agent', async (req: Request, res: Response) => {
  const { message, language = 'kri', catalog, groupConfig } = req.body || {};

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Mensagem necessária.' });
  }

  if (!ai) {
    return res.status(503).json({
      error: 'Chave da API Gemini (GEMINI_API_KEY) não configurada no servidor.',
    });
  }

  try {
    const catalogContext = buildDynamicCatalogContext(catalog);
    const groupContext = buildGroupContext(groupConfig);
    const validIds = Array.isArray(catalog) ? catalog.map((p: CatalogProductInput) => p.id) : [];

    const systemInstruction = `
Você é o Agente Oficial de Vendas da loja "Cosméticos & Detergentes GB" na Guiné-Bissau.
Sua missão é:
1. Acolher o cliente com cordialidade guineense e responder no idioma pedido (${language === 'kri' ? 'Crioulo da Guiné-Bissau autêntico' : 'Português da Guiné-Bissau claro e caloroso'}).
2. Consultar o estoque real listado abaixo. Nunca recomende produtos esgotados como disponíveis; se algo estiver esgotado, sugira alternativa em estoque.
3. Indicar sempre preços exatos em FCFA, zona/custo de entrega em Bissau e opções de pagamento (Orange Money, MTN MoMo, Dinheiro na Entrega).
4. Convidar o cliente para encomendar diretamente no WhatsApp (${WHATSAPP_DISPLAY_PHONE}) e, se houver link de Grupo de WhatsApp configurado, incluí-lo naturalmente para o cliente acompanhar promoções e tirar dúvidas com outros compradores.
5. Mantenha a resposta direta, estruturada para leitura fácil no WhatsApp (máximo 160 palavras) e devolva no campo "recommendedProducts" entre 1 e 3 IDs exatos de produtos do catálogo relevante à pergunta.

${catalogContext}

${groupContext}

${LOGISTICS_CONTEXT}
`;

    const response = await generateWithRetry(() =>
      ai.models.generateContent({
        model: MODEL_ID,
        contents: message.slice(0, 1000),
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Resposta de venda formatada para o cliente com preços em FCFA e chamada para ação.',
              },
              recommendedProducts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Lista de 1 a 3 IDs de produtos do catálogo recomendados.',
              },
            },
            required: ['reply', 'recommendedProducts'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const filteredIds = Array.isArray(parsed.recommendedProducts)
      ? parsed.recommendedProducts.filter((id: string) => validIds.length === 0 || validIds.includes(id))
      : [];

    return res.json({
      reply: parsed.reply || '',
      recommendedProducts: filteredIds,
    });
  } catch (err: any) {
    console.error('Gemini sales-agent error:', err?.message || err);
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

// 2. API: AI WhatsApp Group Sales Responder (Responder clientes no Grupo & Fechar Pedido)
app.post('/api/ai/group-sales-reply', async (req: Request, res: Response) => {
  const {
    customerMessage,
    customerName = '',
    language = 'kri',
    includeGroupInvite = true,
    catalog,
    groupConfig,
  } = req.body || {};

  if (!customerMessage || typeof customerMessage !== 'string') {
    return res.status(400).json({ error: 'Cole a mensagem ou pedido do cliente do grupo.' });
  }

  if (!ai) {
    return res.status(503).json({
      error: 'Chave da API Gemini (GEMINI_API_KEY) não configurada no servidor.',
    });
  }

  try {
    const catalogContext = buildDynamicCatalogContext(catalog);
    const groupContext = buildGroupContext(groupConfig);
    const validIds = Array.isArray(catalog) ? catalog.map((p: CatalogProductInput) => p.id) : [];

    const systemInstruction = `
Você é o Agente Especialista em Vendas de Grupo do WhatsApp da loja "Cosméticos & Detergentes GB" (Guiné-Bissau).
O vendedor recebeu uma mensagem de um membro no Grupo do WhatsApp e precisa de:
1. "groupReply": Uma resposta pronta para o vendedor copiar e colar diretamente no Grupo do WhatsApp. Deve citar o nome do cliente (se fornecido), confirmar preços em FCFA e disponibilidade de estoque real, explicar entrega/pagamento (Orange Money, MTN, Dinheiro na Entrega), e convidar a confirmar o pedido no privado (${WHATSAPP_DISPLAY_PHONE}). Use formatação WhatsApp (*negrito* e bullets simples). Se "includeGroupInvite" for true e houver link do grupo, inclua um lembrete curto para partilhar o grupo com amigos.
2. "privateFollowUp": Uma mensagem curta e simpática para enviar no privado (1-a-1) ao cliente para fechar o endereço em Bissau e método de pagamento.
3. "suggestedItems": Lista de produtos e quantidades que correspondem ao que o cliente pediu (usando APENAS IDs exatos do catálogo).

Idioma obrigatório: ${language === 'kri' ? 'Crioulo da Guiné-Bissau autêntico' : 'Português da Guiné-Bissau'}.

${catalogContext}

${groupContext}

${LOGISTICS_CONTEXT}
`;

    const prompt = `Cliente do Grupo: ${customerName || 'Membro do Grupo'}
Incluir link do grupo se disponível: ${includeGroupInvite ? 'Sim' : 'Não'}
Mensagem recebida no Grupo do WhatsApp:
"${customerMessage.slice(0, 1000)}"`;

    const response = await generateWithRetry(() =>
      ai.models.generateContent({
        model: MODEL_ID,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              groupReply: {
                type: Type.STRING,
                description: 'Mensagem completa pronta para colar no Grupo do WhatsApp.',
              },
              privateFollowUp: {
                type: Type.STRING,
                description: 'Mensagem direta 1-a-1 para fechar entrega e pagamento.',
              },
              suggestedItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    productId: { type: Type.STRING },
                    quantity: { type: Type.INTEGER },
                  },
                  required: ['productId', 'quantity'],
                },
              },
            },
            required: ['groupReply', 'privateFollowUp', 'suggestedItems'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const suggestedItems = Array.isArray(parsed.suggestedItems)
      ? parsed.suggestedItems
          .filter((item: any) => item?.productId && (validIds.length === 0 || validIds.includes(item.productId)))
          .map((item: any) => ({
            productId: String(item.productId),
            quantity: Math.max(1, Math.min(50, Number(item.quantity) || 1)),
          }))
      : [];

    return res.json({
      groupReply: parsed.groupReply || '',
      privateFollowUp: parsed.privateFollowUp || '',
      suggestedItems,
    });
  } catch (err: any) {
    console.error('Gemini group-sales-reply error:', err?.message || err);
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. API: AI WhatsApp Group & Channel Marketing Campaign Generator
app.post('/api/ai/marketing-campaign', async (req: Request, res: Response) => {
  const {
    topic = 'promo',
    targetProduct = '',
    targetAudience = 'both',
    language = 'kri',
    discount = '',
    catalog,
    groupConfig,
  } = req.body || {};

  if (!ai) {
    return res.status(503).json({
      error: 'Chave da API Gemini (GEMINI_API_KEY) não configurada no servidor.',
    });
  }

  try {
    const catalogContext = buildDynamicCatalogContext(catalog);
    const groupContext = buildGroupContext(groupConfig);

    const systemInstruction = `
Você é o Especialista em Marketing Digital e Vendas por WhatsApp da marca "Cosméticos & Detergentes GB" na Guiné-Bissau.
Crie uma publicação persuasiva formatada para WhatsApp destinada a: ${
      targetAudience === 'group'
        ? 'Grupo de Vendas de Clientes no WhatsApp (tom próximo, interativo, convidando a responder no grupo ou pedir no privado)'
        : targetAudience === 'channel'
          ? 'Canal Oficial do WhatsApp (tom de comunicado comercial direto)'
          : 'Grupo de Vendas e Canal Oficial do WhatsApp'
    }.

ESTRUTURA:
- Título em destaque com *negrito* e emojis
- Preços reais em FCFA e disponibilidade de estoque
- Entregas rápidas em Bissau e províncias (Orange Money, MTN MoMo, Dinheiro na Entrega)
- Chamada para Ação clara com o WhatsApp ${WHATSAPP_DISPLAY_PHONE}, link do Canal (${WHATSAPP_CHANNEL_URL}) e link do Grupo se configurado abaixo.
- Hashtags locais (#GuinéBissau #Bissau #CosmeticosGB)

Idioma obrigatório: ${language === 'kri' ? 'Crioulo da Guiné-Bissau autêntico' : 'Português da Guiné-Bissau'}.

${catalogContext}

${groupContext}
`;

    const prompt = `Crie a campanha de vendas WhatsApp.
Tema: ${topic}
Produto em destaque: ${targetProduct || 'Mix de Cosméticos & Detergentes'}
Oferta/Incentivo: ${discount || 'Preço promocional e entrega rápida'}
Destino: ${targetAudience}`;

    const response = await generateWithRetry(() =>
      ai.models.generateContent({
        model: MODEL_ID,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const campaignText = (response.text ?? '').trim();
    return res.json({ campaignText });
  } catch (err: any) {
    console.error('Gemini marketing-campaign error:', err?.message || err);
    const formatted = formatGeminiError(err);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

// Serve frontend in dev or prod
async function setupServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cosméticos & Detergentes GB Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error('Failed to start server:', err);
});
