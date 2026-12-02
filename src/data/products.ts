import { Product, DeliveryZone, WhatsAppChannelPost } from '../types';
import { ASSET_IMAGES } from './assets';

export const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029Vb7tU7l3QxRuOJ6MqV0y';
export const WHATSAPP_PHONE_NUMBER = '245955519558'; // Contacto oficial de atendimento: 955 519 558
export const WHATSAPP_DISPLAY_PHONE = '+245 955 519 558';

export const PRODUCTS: Product[] = [
  {
    id: 'det-01',
    name: {
      kri: 'Ditirjenti Líkuidu Perfumadu "Brilho Bissau" 1.5L',
      por: 'Detergente Líquido Perfumado "Brilho Bissau" 1.5L',
    },
    category: 'detergentes',
    categoryLabel: {
      kri: 'Ditirjenti & Limpisa',
      por: 'Detergentes & Limpeza',
    },
    priceXOF: 2500,
    originalPriceXOF: 3000,
    volume: '1.5 Litros',
    image: ASSET_IMAGES.detergentKit,
    rating: 4.9,
    reviewsCount: 78,
    inStock: true,
    stockQty: 34,
    tag: {
      kri: 'Mais Vendidu',
      por: 'Mais Vendido',
    },
    description: {
      kri: 'Ditirjenti multí-uzu konsentradu ku txeru di limom fofor. Ta limpa tjon, azulejus ku morkadu di kaza sem estraga klor.',
      por: 'Detergente multiusos concentrado com essência fresca de limão e flores tropicais. Limpa pisos, ladrilhos e superfícies domésticas com brilho instantâneo.',
    },
    benefits: {
      kri: [
        'Ta kaba ku gordura fásil sem kansa brasu',
        'Txeru sabi ta dura 48 óras na kaza',
        'Rende muto: só 2 tampinhas na baldi di agu',
        'Ka ta kema mô nen ka ta straga klor di tjon'
      ],
      por: [
        'Ação desengordurante profunda para cozinhas e chão',
        'Fragrância duradoura com frescura por até 48 horas',
        'Fórmula ultra-concentrada: 2 tampas por balde de 10L',
        'Fórmula suave que protege as mãos do utilizador'
      ]
    },
    howToUse: {
      kri: 'Mete 2 tampinhas na un baldi ku 5 ti 10 litru di agu. Pasa panu na tjon ou limpa meza.',
      por: 'Dilua 2 tampas em 5 a 10 litros de água. Aplique com pano limpo ou esfregona em qualquer piso lavável.'
    },
    ingredients: 'Tensoativos aniónicos biodegradáveis, essência cítrica natural, agente antibacteriano e água purificada.'
  },
  {
    id: 'cos-01',
    name: {
      kri: 'Loçon Hidratanti Karité Puru & Óliu di Argan "Oraina" 400ml',
      por: 'Loção Corporal Manteiga de Karité Pura & Argan "Oraina" 400ml',
    },
    category: 'cosmeticos',
    categoryLabel: {
      kri: 'Kusmetiku & Peli',
      por: 'Cosméticos & Pele',
    },
    priceXOF: 5000,
    originalPriceXOF: 6000,
    volume: '400 ml',
    image: ASSET_IMAGES.sheaLotion,
    rating: 5.0,
    reviewsCount: 94,
    inStock: true,
    stockQty: 22,
    tag: {
      kri: 'Karité Orijinal',
      por: 'Karité 100% Puro',
    },
    description: {
      kri: 'Loçon di klor ku mantega di karité puru ku óliu di argan. Ta da peli un lus ku maciesa spesial na ténpu di bentu séku (harmatã).',
      por: 'Loção corporal rica em manteiga de karité biológica prensada a frio e óleo de argan. Nutrição profunda para combater o ressecamento, harmatão e sol forte da Guiné-Bissau.',
    },
    benefits: {
      kri: [
        'Ta kudi ku peli séku i ta kaba ku rankader',
        'Peli ta fika lizinhu i ta lusia ku saúdi',
        'Ka ta pega nen ka ta fika grudentu',
        'Txeru suave di baunilha ku floris naturás'
      ],
      por: [
        'Hidratação intensiva para peles secas e expostas ao clima tropical',
        'Textura aveludada de rápida absorção sem sensação gordurosa',
        'Aumenta a elasticidade e uniformiza o tom da pele',
        'Aroma delicado com notas de sândalo e baunilha natural'
      ]
    },
    howToUse: {
      kri: 'Pasa na tudu korpu dipus di toma banhu, mas spesiálmenti na joedju ku kutubel.',
      por: 'Aplicar diariamente após o banho com massagem suave em todo o corpo, com ênfase em cotovelos e pernas.'
    },
    ingredients: 'Butyrospermum Parkii (Shea Butter), Argania Spinosa Kernel Oil, Vitamina E, Glicerina Vegetal.'
  },
  {
    id: 'cab-01',
    name: {
      kri: 'Champô Nutritivu ku Méskara di Kabelu "Aura Botânica" Duo',
      por: 'Duo Champô Nutritivo & Máscara Capilar Reparadora "Aura Botânica"',
    },
    category: 'cabelo',
    categoryLabel: {
      kri: 'Kabelu & Pentiau',
      por: 'Cabelos & Penteados',
    },
    priceXOF: 7000,
    originalPriceXOF: 8500,
    volume: '300ml + 300ml',
    image: ASSET_IMAGES.hairCare,
    rating: 4.8,
    reviewsCount: 62,
    inStock: true,
    stockQty: 15,
    tag: {
      kri: 'Kabelu Fórti',
      por: 'Restauração Total',
    },
    description: {
      kri: 'Kit konpletu ku champô sem sulfatu ku méskara di hidratason fórti pa transas, kabelu krispu ou tratadu.',
      por: 'Kit profissional composto por champô sem sulfatos e máscara de reparação intensiva com óleo de rícino, baobá e flor de hibisco para caracóis, tranças e cabelos desfrisados.',
    },
    benefits: {
      kri: [
        'Ta distorsa i ta fasilita pentia sem durbi kabelu',
        'Ta da brasi i ta fásikabelu krispu fika suave',
        'Ótimo pa kudi ku kuróru di kabesa debaxu di transas',
        'Kabelu ka ta kebra mais facil'
      ],
      por: [
        'Fortalece os folículos e reduz a quebra capilar em até 85%',
        'Define caracóis com leveza e movimento natural',
        'Nutre o couro cabeludo antes e durante o uso de tranças',
        'Livre de parabenos, petrolatos e sulfatos pesados'
      ]
    },
    howToUse: {
      kri: 'Laba kabelu ku champô, dipus pasa méskara i dexa 15 minutu na kabesa antis di kaba ku agu.',
      por: 'Lave o couro cabeludo com o champô. Aplique a máscara mecha a mecha, deixe atuar 15 minutos e enxague abundantemente.'
    },
    ingredients: 'Extrato de Hibisco, Óleo de Rícino Preto, Manteiga de Manga, Pantenol (Pró-Vitamina B5).'
  },
  {
    id: 'pack-01',
    name: {
      kri: 'Pakkoti Família "Kaza Limpu & Bilesa Bijagós"',
      por: 'Pack Completo "Lar Impecável & Beleza Bijagós"',
    },
    category: 'packs',
    categoryLabel: {
      kri: 'Pakkoti Promosional',
      por: 'Packs Promocionais',
    },
    priceXOF: 13500,
    originalPriceXOF: 16500,
    volume: 'Kit 4 Itens Essenciais',
    image: ASSET_IMAGES.heroBanner,
    rating: 5.0,
    reviewsCount: 110,
    inStock: true,
    stockQty: 12,
    tag: {
      kri: 'Poupansa 3.000 FCFA',
      por: 'Poupança de 3.000 FCFA',
    },
    description: {
      kri: 'Pakkoti prinsipal ki ta djunta Ditirjenti Líkuidu 1.5L + Sabon em pó 3kg + Loçon di Karité 400ml + Saboneti Perfumadu. Tudu nun sô pedidu!',
      por: 'O combo favorito das famílias guineenses: Detergente Brilho Bissau 1.5L, Sabão em Pó Perfumado 3kg, Loção Corporal Karité Oraina 400ml e Sabonete Artesanal Perfumado.',
    },
    benefits: {
      kri: [
        'Poupansa garanti di 3.000 FCFA na un sô konpra',
        'Entrega grátis na tudu bairru di Bissau Sentral',
        'Tudo ki bu família meste pa kasa ku korpu fika limpi i cheiroso',
        'Prioridadi na entrega rapida'
      ],
      por: [
        'Economia imediata de 3.000 FCFA em relação aos itens avulsos',
        'Entrega prioritária gratuita para a zona metropolitana de Bissau',
        'Cobre todas as necessidades higiénicas e cosméticas da família',
        'Embalagem segura e reforçada para transporte'
      ]
    },
    howToUse: {
      kri: 'Kit konpletu pa uzu di kada dia na kaza ku ijiene di família.',
      por: 'Utilize os produtos conforme as instruções individuais de cada embalagem.'
    },
    ingredients: 'Contém os 4 produtos originais lacrados de fábrica com garantia de autenticidade.'
  },
  {
    id: 'det-02',
    name: {
      kri: 'Sabom em Pó Fórti "Lumin Fresh" 3kg Perfumadu',
      por: 'Sabão em Pó Concentrado "Lumin Fresh" 3kg Perfumado',
    },
    category: 'detergentes',
    categoryLabel: {
      kri: 'Ditirjenti & Limpisa',
      por: 'Detergentes & Limpeza',
    },
    priceXOF: 4500,
    originalPriceXOF: 5200,
    volume: '3 Quilogramas (3kg)',
    image: ASSET_IMAGES.detergentKit,
    rating: 4.9,
    reviewsCount: 88,
    inStock: true,
    stockQty: 40,
    tag: {
      kri: 'Roupas Brankas',
      por: 'Brancura Impecável',
    },
    description: {
      kri: 'Sabom em pó ku poder di osijéniu ativu. Ta kaba ku manxas di barro, suor ku manxa di kumida na ropa branku ku di klor.',
      por: 'Sabão em pó de alto rendimento formulado com enzimas ativas. Remove manchas difíceis de lama, gordura e transpiração sem desgastar as fibras têxteis.',
    },
    benefits: {
      kri: [
        'Ta laba ropa ku pouku spuma mas muto poder di limpisa',
        'Roupas brankas ta fika ta lusí sima nobu',
        'Txeru fresku ta dura simana interu na armáriu',
        'Fásil di kaba ku agu, ka ta dexa marcas brankas na ropa pretu'
      ],
      por: [
        'Eficaz na lavagem manual ou em máquina automática',
        'Preserva as cores vivas e realça o branco natural',
        'Fórmula anti-calcário adaptada à água da região',
        'Fragrância floral refrescante e duradoura'
      ]
    },
    howToUse: {
      kri: 'Uza 1 kopo pa un bacia grandi di ropa. Dexa ropa di modju 20 minutu pa manxas sai so.',
      por: 'Dissolva 1 copo medidor para uma bacia média com roupa. Para nódoas difíceis, deixe de molho por 20 minutos.'
    },
    ingredients: 'Carbonato de sódio, enzimas bio-ativas, branqueador ótico, fragrância floral fresca.'
  },
  {
    id: 'cos-02',
    name: {
      kri: 'Pomada Tradisional di Karité Puru dos Bijagós 250g',
      por: 'Manteiga Pura de Karité Artesanal dos Bijagós 250g',
    },
    category: 'cosmeticos',
    categoryLabel: {
      kri: 'Kusmetiku & Peli',
      por: 'Cosméticos & Pele',
    },
    priceXOF: 3500,
    originalPriceXOF: 4000,
    volume: '250g',
    image: ASSET_IMAGES.sheaLotion,
    rating: 5.0,
    reviewsCount: 145,
    inStock: true,
    stockQty: 28,
    tag: {
      kri: 'Tradison 100% Naturau',
      por: '100% Puro e Artesanal',
    },
    description: {
      kri: 'Mantega di karité puru produxidu di manera tradisionau. Bon pa peli di mininus, pa kurpa firida lebi, labius raxadu ku dornu na músculu.',
      por: 'Manteiga de karité virgem, extraída e batida artesanalmente. Indicada para pele sensível de bebés, hidratação de lábios gretados, estrias e massagens relaxantes.',
    },
    benefits: {
      kri: [
        'Purumenti naturau sem kímiku ninhun',
        'Kura peli raxadu ku labius séku',
        'Prutexon total kontra bentu séku di Harmatã',
        'Bon pa peli suavi di bebé'
      ],
      por: [
        'Fórmula hipoalergénica sem conservantes nem corantes',
        'Acelera a cicatrização e regeneração celular',
        'Excelente barreira protetora contra o vento seco de harmatão',
        'Seguro para recém-nascidos e gestantes'
      ]
    },
    howToUse: {
      kri: 'Kenta un bokadinhu na palma di bu mô pa derreti, dipus pasa dretu na peli ou kabelu.',
      por: 'Aqueça uma pequena quantidade entre as palmas das mãos até derreter e espalhe na área desejada.'
    },
    ingredients: '100% Vitellaria Paradoxa (Unrefined Raw Shea Butter).'
  },
  {
    id: 'det-03',
    name: {
      kri: 'Lixívia & Kloru Desinfetanti Hospitalar 1L "Sanex Bissau"',
      por: 'Lixívia & Cloro Desinfetante Multisuperfícies 1L "Sanex"',
    },
    category: 'detergentes',
    categoryLabel: {
      kri: 'Ditirjenti & Limpisa',
      por: 'Detergentes & Limpeza',
    },
    priceXOF: 1500,
    volume: '1 Litro',
    image: ASSET_IMAGES.detergentKit,
    rating: 4.7,
    reviewsCount: 49,
    inStock: true,
    stockQty: 45,
    tag: {
      kri: 'Mata 99.9% Mikróbiu',
      por: 'Elimina 99.9% Bactérias',
    },
    description: {
      kri: 'Kloru fórti pa desinfeta kaza di banhu, ralus, kubiku di lixu i pa disinfeta agu di lavaji ku seguransa.',
      por: 'Hipoclorito purificado a 5% para desinfeção cirúrgica de casas de banho, pisos, cozinhas e tratamento higiénico de superfícies.',
    },
    benefits: {
      kri: [
        'Desinfeson fórti kontra mikróbiu ku vírus',
        'Kaba ku mau txeru na esgotu ku kaza di banhu',
        'Brania azulejus ku tjon amarelêdu',
        'Preço amigu pa tudu família'
      ],
      por: [
        'Máxima eficácia antimicrobiana comprovada',
        'Neutraliza odores desagradáveis instantaneamente',
        'Recupera o brilho e brancura de sanitários',
        'Excelente custo-benefício para uso doméstico ou comercial'
      ]
    },
    howToUse: {
      kri: 'Uza 1 copinhu na 5L di agu pa tjon. Pa sanitáriu uza puru i dexa 10 minutu antis di laba.',
      por: 'Dilua 100ml em 5L de água para limpeza de pisos. Para sanitários, aplique puro e deixe atuar por 10 minutos.'
    },
    ingredients: 'Hipoclorito de Sódio a 5%, estabilizante alcalino e água tratada.'
  },
  {
    id: 'cab-02',
    name: {
      kri: 'Óliu di Rícino & Karité pa Ponta di Kabelu 150ml',
      por: 'Óleo Reparador de Rícino & Karité para Pontas e Raiz 150ml',
    },
    category: 'cabelo',
    categoryLabel: {
      kri: 'Kabelu & Pentiau',
      por: 'Cabelos & Penteados',
    },
    priceXOF: 3800,
    volume: '150 ml',
    image: ASSET_IMAGES.hairCare,
    rating: 4.9,
    reviewsCount: 53,
    inStock: true,
    stockQty: 18,
    tag: {
      kri: 'Kresimentu Rápido',
      por: 'Crescimento Capilar',
    },
    description: {
      kri: 'Óliu puru pa masaia kuróru di kabesa, ta djuda kabelu kresi rapídu, fórti i ta kudi ku pontas spigadu.',
      por: 'Fórmula nutritiva que estimula a circulação capilar, acelera o crescimento saudável e sela as cutículas danificadas.',
    },
    benefits: {
      kri: [
        'Kabelu ta kresi mas rapido i mas grosu',
        'Alivia komison ku sekura na kabesa ku transas',
        'Da un brasi naturau sem fika pisadu',
        'Pruteji kontra kalor di sekador'
      ],
      por: [
        'Estimula o nascimento de novos fios e previne a queda',
        'Alivia a sensação de comichão em tranças e penteados protetores',
        'Brilho espelhado e toque sedoso',
        'Proteção contra a exposição solar intensa'
      ]
    },
    howToUse: {
      kri: 'Mete algun goti na djedos i masaia kuróru di kabesa 2 a 3 bes pa simana.',
      por: 'Aplique algumas gotas no couro cabeludo e massageie com a ponta dos dedos 2 a 3 vezes por semana.'
    },
    ingredients: 'Ricinus Communis Seed Oil, Butyrospermum Parkii, Tocopherol (Vitamina E).'
  }
];

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'bissau-central',
    name: 'Bissau Sentral (Praça, Bissau Velho, Missira, Cupilum)',
    feeXOF: 1000,
    estimatedTime: {
      kri: '2 a 3 óras',
      por: '2 a 3 horas'
    }
  },
  {
    id: 'bissau-bandim',
    name: 'Bandim, Chão de Papel, Belém, Cuntum, Luanda',
    feeXOF: 1000,
    estimatedTime: {
      kri: '2 a 4 óras',
      por: '2 a 4 horas'
    }
  },
  {
    id: 'bissau-periferia',
    name: 'Antula, Plack 1 e 2, Santa Luzia, Sintra, Bôr, Aeroporto',
    feeXOF: 1500,
    estimatedTime: {
      kri: '3 a 5 óras',
      por: '3 a 5 horas'
    }
  },
  {
    id: 'bissau-safim',
    name: 'Safim, Nhacra, Prabis, Quinhamel, Biombo',
    feeXOF: 2500,
    estimatedTime: {
      kri: 'Mesmu dia (tardi)',
      por: 'Mesmo dia (tarde)'
    }
  },
  {
    id: 'interior-provincias',
    name: 'Interior / Províncias (Bafatá, Gabú, Canchungo, Mansôa, Buba, Bijagós)',
    feeXOF: 3500,
    estimatedTime: {
      kri: '24 óras (via transporti regular)',
      por: '24 horas (via transporte regular acordado)'
    }
  }
];

export const CHANNEL_POSTS: WhatsAppChannelPost[] = [
  {
    id: 'post-01',
    date: 'Hoje, 09:15',
    title: {
      kri: 'NOVA REMESSA DI SABOM EM PÓ & KARITÉ!',
      por: 'NOVA REMESSA DE SABÃO EM PÓ & KARITÉ BIJAGÓS!'
    },
    message: {
      kri: 'Nô kaba di diskarga nova remesa di Sabom em Pó Lumin Fresh 3kg ku Mantega di Karité pura! Aproveita pamodi stock ta kaba rapídu na Bissau. Manda bu pedidu ou djudiga no canal!',
      por: 'Acabou de chegar ao nosso entreposto a nova remessa de Sabão em Pó Lumin Fresh 3kg e Manteiga de Karité Artesanal. Stock limitado com entregas em todo o país.'
    },
    badge: {
      kri: 'Txiga agora!',
      por: 'Novidade Fresca'
    },
    likes: 184
  },
  {
    id: 'post-02',
    date: 'Ontem, 16:30',
    title: {
      kri: 'PROMOÇON: PACK KAZA LIMPU KU DESKONTU',
      por: 'PROMOÇÃO ESPECIAL: PACK LAR IMPECÁVEL'
    },
    message: {
      kri: 'Pakkoti Família ku 4 itens por apenas 13.500 FCFA (poupansa di 3.000 FCFA). Entrega di borla pa Bissau sentral!',
      por: 'Leve o combo de limpeza profunda + cuidados corporais com 3.000 FCFA de desconto e entrega gratuita em Bissau Central!'
    },
    badge: {
      kri: 'Promoçon',
      por: 'Promoção'
    },
    likes: 247
  },
  {
    id: 'post-03',
    date: 'Esta semana',
    title: {
      kri: 'DIKA DI DITIRJENTI: KUMA KI TA TIRA MANXA DI BARRO',
      por: 'DICA TÉCNICA: COMO ELIMINAR MANCHAS DIFÍCEIS'
    },
    message: {
      kri: 'Mete 1 kulher di Sabom Lumin Fresh ku un goti di agu mornu diretamenti riba manxa 10 minutu antis di laba. Roupas ta fika novu!',
      por: 'Aplique uma pasta de sabão em pó Lumin Fresh com água morna diretamente sobre a mancha antes de enxaguar. Resultados comprovados!'
    },
    badge: {
      kri: 'Dika di Kaza',
      por: 'Dica do Especialista'
    },
    likes: 312
  }
];

export const TESTIMONIALS = [
  {
    id: 't-1',
    name: 'Aissatu Embaló',
    location: 'Bandim, Bissau',
    role: 'Cliente Frequente',
    comment: {
      kri: 'Sabom Lumin Fresh ku Ditirjenti Brilho mudá nha kaza. Roupas ta fika ta txera sabi simana interu. Pedidu na WhatsApp ta txiga na óra serta!',
      por: 'O sabão Lumin Fresh e o detergente Brilho transformaram a limpeza da minha casa. As roupas ficam perfumadas e a entrega no WhatsApp é super pontual.'
    },
    rating: 5
  },
  {
    id: 't-2',
    name: 'Bacar Camará',
    location: 'Chão de Papel, Bissau',
    role: 'Pai de Família & Comerciante',
    comment: {
      kri: 'Mantega di Karité pura ta mara! Nha fidjus ka ta sinti mas bentu séku di Harmatã na peli. Pagu ku Orange Money fásil dmas.',
      por: 'A manteiga de karité pura é de primeiríssima qualidade. Protegeu os meus filhos do harmatão. Pagamento via Orange Money muito prático.'
    },
    rating: 5
  },
  {
    id: 't-3',
    name: 'Domingas Vieira',
    location: 'Bafatá / Interior',
    role: 'Dona de Salão de Cabeleireiro',
    comment: {
      kri: 'Nha salon na Bafatá só ta usa es champô ku méskara Aura. Klientis ta ama! Mandá pidi na WhatsApp, mandadu na transporti i txiga dreti.',
      por: 'O meu salão em Bafatá só utiliza os produtos Aura e os óleos de rícino. Encomendo pelo WhatsApp e recebo via transporte sem falhas.'
    },
    rating: 5
  }
];
