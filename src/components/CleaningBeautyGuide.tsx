import React, { useState } from 'react';
import { Sparkles, Sun, Droplets, Wind, ShieldAlert, Check, ShoppingBag } from 'lucide-react';
import { Language, Product } from '../types';
import { translations } from '../data/translations';

interface CleaningBeautyGuideProps {
  language: Language;
  products: Product[];
  onAddToCart: (product: Product) => void;
}

export const CleaningBeautyGuide: React.FC<CleaningBeautyGuideProps> = ({
  language,
  products,
  onAddToCart,
}) => {
  const t = translations[language];
  const [activeTab, setActiveTab] = useState<'harmattan' | 'laundry' | 'sanitization' | 'hair'>('harmattan');

  const guideTopics = {
    harmattan: {
      id: 'harmattan',
      title: {
        kri: 'Bentu Séku (Harmatã) ku Peli Séku',
        por: 'Pele Ressecada e Vento Seco (Harmatão)',
      },
      icon: Wind,
      problem: {
        kri: 'Na ténpu di bentu séku i poeira na Bissau, peli ta kaba ku umidadi, ta ranka i labius ta raska fásil.',
        por: 'Durante o período de poeira e vento seco na Guiné-Bissau, a pele perde hidratação rapidamente, gerando descamação e desconforto.',
      },
      solution: {
        kri: 'Uza Mantega di Karité pura ou Loçon Oraina logo dipus di banhu ku peli inda un poku umidu pa prende hidrataçon.',
        por: 'Aplique a manteiga pura de Karité ou a Loção Oraina imediatamente após o banho com a pele ainda ligeiramente húmida para selar a hidratação.',
      },
      recommendedProductId: 'cos-01',
      tips: {
        kri: [
          'Evita toma banhu ku agu kenti dimás pamodi ta seka peli mas',
          'Pasa mantega di karité na labius antis di sai di kaza',
          'Bebe txeu agu durante o dia na Bissau'
        ],
        por: [
          'Evite banhos excessivamente quentes que retiram a camada lipídica',
          'Aplique uma fina camada de karité nos lábios antes de sair',
          'Mantenha uma hidratação interna bebendo bastante água fresca'
        ]
      }
    },
    laundry: {
      id: 'laundry',
      title: {
        kri: 'Manxa di Barro ku Gordura na Ropa',
        por: 'Nódoas de Terra Vermelha e Gordura',
      },
      icon: Droplets,
      problem: {
        kri: 'Barro vermedju di Bissau ku manxa di azeiti di palma ta pega fórti na tecidos branku ku koloridu.',
        por: 'A terra vermelha e os óleos de cozinha tradicionais mancham as roupas se não forem tratados com a enzima certa.',
      },
      solution: {
        kri: 'Fasi un pasta ku Sabom Lumin Fresh ku un goti di agu mornu, masaia direta na manxa 15 minutu antis di laba normal.',
        por: 'Crie uma pasta espessa com o Sabão em Pó Lumin Fresh e água morna, esfregue suavemente e deixe atuar 15 minutos antes da lavagem geral.',
      },
      recommendedProductId: 'det-02',
      tips: {
        kri: [
          'Nunka ka bu uza feru di ngoma riba manxa antis di el sai completamenti',
          'Dexa ropa branku di modju na sol matutino ku poku sabom',
          'Separa ropa branku di ropa ku klor sempri'
        ],
        por: [
          'Nunca passe a ferro sobre tecidos manchados, pois o calor fixa a sujidade',
          'O sol matinal suave potencializa a ação clareadora do oxigénio ativo',
          'Lave sempre as roupas brancas separadas das coloridas'
        ]
      }
    },
    sanitization: {
      id: 'sanitization',
      title: {
        kri: 'Desinfeson di Kaza di Banhu & Agu',
        por: 'Desinfeção Profunda do Lar & Sanitários',
      },
      icon: ShieldAlert,
      problem: {
        kri: 'Humidadi di klima tropical ta fasi bolor, limo ku mikróbiu prolifera rapídu na kaza di banhu ku cozina.',
        por: 'A humidade tropical favorece o mofo, bactérias e odores em ralos, bancadas e pisos sanitários.',
      },
      solution: {
        kri: 'Uza Lixivia Sanex misturadu ku Ditirjenti Líkuidu Brilho Bissau pa tjon fika limpu, ta txera sabi i 100% desinfetadu.',
        por: 'Combine a lixívia concentrada e o detergente Brilho Bissau na proporção correta para matar 99.9% dos germes e deixar aroma floral duradouro.',
      },
      recommendedProductId: 'det-01',
      tips: {
        kri: [
          'Abre janelas duranti lavaji pa ar ventila sabi',
          'Limpa morkadu di kubiku di lixu 2 bes pa simana',
          'Uza luva di borracha pa proteji môs'
        ],
        por: [
          'Ventile sempre as áreas durante e após a desinfeção',
          'Higienize os caixotes de lixo e ralos duas vezes por semana',
          'Use luvas domésticas de borracha para proteção das mãos'
        ]
      }
    },
    hair: {
      id: 'hair',
      title: {
        kri: 'Kudi ku Transas & Kabelu Krispu',
        por: 'Cuidado de Tranças e Cabelo Crespo',
      },
      icon: Sparkles,
      problem: {
        kri: 'Kabelu ta fika ku kuróru séku ku komison debaxu di transas i pontas ta spiga fásil ku calor.',
        por: 'O couro cabeludo sob tranças perde oleosidade natural, provocando comichão e quebra nas pontas com o calor.',
      },
      solution: {
        kri: 'Gota algun pinga di Óliu di Rícino & Karité nas raizes 2 bes pa simana i usa Méskara Aura dipus di solta transas.',
        por: 'Aplique algumas gotas de óleo nas divisórias das tranças para acalmar o couro cabeludo e use a máscara reparadora para recuperar os fios.',
      },
      recommendedProductId: 'cab-01',
      tips: {
        kri: [
          'Dromi ku lenço ou fronha di cetim pa kabelu ka perde brasi',
          'Nunka ka bu mara kabelu molhadu dimás',
          'Pentia sempre di baxu pa riba ku carinho'
        ],
        por: [
          'Utilize lenço de cetim à noite para preservar a nutrição dos fios',
          'Evite prender os cabelos com excesso de humidade',
          'Desembarace sempre das pontas em direção à raiz'
        ]
      }
    }
  };

  const currentTopic = guideTopics[activeTab];
  const recommendedProduct = products.find((p) => p.id === currentTopic.recommendedProductId) || products[0];

  return (
    <section id="dikas-limpisa" className="py-16 sm:py-20 bg-stone-50 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            {language === 'kri' ? 'SAVER DI DONA DI KAZA' : 'CONSELHOS PRÁTICOS'}
          </div>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900 tracking-tight">
            {t.guideTitle}
          </h2>
          <p className="text-sm sm:text-base text-stone-600">
            {t.guideSubtitle}
          </p>
        </div>

        {/* Interactive Problem / Category Selector Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {(Object.keys(guideTopics) as Array<keyof typeof guideTopics>).map((key) => {
            const item = guideTopics[key];
            const Icon = item.icon;
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-stone-500'}`} />
                <span>{item.title[language]}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Guide Details */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-rose-700 uppercase tracking-wider">
                  {language === 'kri' ? 'Dificuldadi Komum' : 'O Desafio do Clima'}
                </div>
                <p className="text-sm sm:text-base text-stone-800 font-medium leading-relaxed">
                  {currentTopic.problem[language]}
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                  {language === 'kri' ? 'Soluçon Prátiku' : 'A Solução Recomendada'}
                </div>
                <p className="text-sm sm:text-base text-stone-600 leading-relaxed bg-emerald-50/70 p-4 rounded-xl border border-emerald-100">
                  {currentTopic.solution[language]}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                  {language === 'kri' ? '3 Regras di Oru:' : 'Regras Essenciais:'}
                </div>
                <ul className="space-y-2">
                  {currentTopic.tips[language].map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-stone-700">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommended Product Box */}
            <div className="lg:col-span-5 bg-stone-50 rounded-xl p-5 border border-stone-200 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {language === 'kri' ? 'Produtu Indicadu pa es Dika' : 'Produto Indicado para esta Dica'}
              </div>

              <div className="flex items-center gap-4">
                <img
                  src={recommendedProduct.image}
                  alt={recommendedProduct.name[language]}
                  className="w-20 h-20 object-cover rounded-lg border border-stone-200 bg-white"
                  referrerPolicy="no-referrer"
                />
                <div className="space-y-1 min-w-0">
                  <h4 className="text-sm font-bold text-stone-900 line-clamp-2">
                    {recommendedProduct.name[language]}
                  </h4>
                  <div className="text-xs text-stone-500">
                    {recommendedProduct.volume}
                  </div>
                  <div className="text-sm font-mono font-bold text-emerald-800 tabular-nums">
                    {recommendedProduct.priceXOF.toLocaleString('pt-PT')} FCFA
                  </div>
                </div>
              </div>

              <button
                onClick={() => onAddToCart(recommendedProduct)}
                disabled={!recommendedProduct || recommendedProduct.stockQty <= 0 || !recommendedProduct.inStock}
                className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed text-white rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {recommendedProduct && (recommendedProduct.stockQty <= 0 || !recommendedProduct.inStock)
                    ? t.outOfStock
                    : language === 'kri'
                      ? 'Pega es produtu'
                      : 'Adicionar ao Carrinho'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
