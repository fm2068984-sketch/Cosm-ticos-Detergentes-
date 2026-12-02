import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';
import { translations } from '../data/translations';

interface PWAInstallButtonProps {
  language: Language;
  variant?: 'hero' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const t = translations[language];

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuideModal(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={
          variant === 'hero'
            ? 'inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-stone-800 hover:bg-stone-700 text-emerald-300 border border-emerald-500/30 font-semibold rounded-lg transition-all text-sm cursor-pointer whitespace-nowrap'
            : 'inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-900 bg-emerald-100 hover:bg-emerald-200 rounded-lg border border-emerald-300 transition-colors whitespace-nowrap cursor-pointer'
        }
        title={
          language === 'kri'
            ? 'Instala app na bu telefoni pa uza sem internet'
            : 'Instalar aplicação para usar sem Internet (Offline)'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.installAppBtn}</span>
      </button>

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-800 font-serif font-bold text-lg">
                <Smartphone className="w-5 h-5" />
                <h3>
                  {language === 'kri'
                    ? 'Instala App Offline'
                    : 'Instalar Aplicação Offline'}
                </h3>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="p-1 text-stone-400 hover:text-stone-800 rounded-lg cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="text-xs sm:text-sm text-stone-600 space-y-2 leading-relaxed">
                <p>
                  {language === 'kri'
                    ? 'Pa instala Cosméticos & Detergentes GB na bu iPhone ou iPad i uza sem internet:'
                    : 'Para instalar a app Cosméticos & Detergentes GB no seu iPhone/iPad e usar sem Internet:'}
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 text-stone-800 font-medium">
                  <li>
                    {language === 'kri'
                      ? 'Toka na butom Partilha (Share) na barra di Safari.'
                      : 'Toque no botão Partilhar na barra inferior do Safari.'}
                  </li>
                  <li>
                    {language === 'kri'
                      ? 'Rola pa baxu i toka na "Adisiona na Tela Inicial".'
                      : 'Deslize para baixo e toque em "Adicionar ao Ecrã Principal".'}
                  </li>
                </ol>
              </div>
            ) : (
              <div className="text-xs sm:text-sm text-stone-600 space-y-2 leading-relaxed">
                <p>
                  {language === 'kri'
                    ? 'Pa instala na bu Android ou computador i trabadja sem internet:'
                    : 'Para instalar no seu Android ou computador e aceder sem Internet:'}
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 text-stone-800 font-medium">
                  <li>
                    {language === 'kri'
                      ? 'Abri o menu di navegador (⋮ na Chrome/Edge).'
                      : 'Abra o menu do navegador (⋮ no canto superior do Chrome/Edge).'}
                  </li>
                  <li>
                    {language === 'kri'
                      ? 'Skodji "Instalar aplicação" ou "Adicionar ao ecrã inicial".'
                      : 'Selecione "Instalar aplicação" ou "Adicionar ao ecrã principal".'}
                  </li>
                </ol>
              </div>
            )}

            <button
              onClick={() => setShowGuideModal(false)}
              className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {language === 'kri' ? 'Ntindidu' : 'Entendido'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
