import React from 'react';
import { X } from 'lucide-react';

interface AboutDrawerProps {
  isOled: boolean;
  onClose: () => void;
}

export const AboutDrawer: React.FC<AboutDrawerProps> = ({ isOled, onClose }) => {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm interactive-control"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-t-3xl max-h-[85dvh] p-6 flex flex-col gap-4 overflow-y-auto drawer-content touch-pan-y ${
          isOled ? 'bg-[#0a0a0a] text-stone-200 border-t border-[#222]' : 'bg-white text-stone-800'
        }`}
      >
        <div className="flex justify-between items-center border-b pb-3 border-inherit">
          <div>
            <h2 className="text-base font-serif font-bold text-[#a67c52]">Safa — صفاء</h2>
            <p className="text-xs opacity-50">Pureté & Sérénité Spirituelle</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-stone-500/10">
            <X size={18} />
          </button>
        </div>
        <div className="space-y-3 text-xs leading-relaxed opacity-80">
          <p>
            <strong>Safa</strong> reproduit l'esthétique et la forme d'un authentique chapelet drapé.
          </p>
          <ul className="space-y-1.5 list-disc list-inside font-mono">
            <li>✨ 100% Gratuit & Sans Publicité</li>
            <li>🛠️ Créateur de Routines sur-mesure</li>
            <li>🔒 Aucune collecte de données personnelles</li>
            <li>📱 Fonctionne 100% Hors-Ligne (PWA)</li>
            <li>📚 Sources des Hadiths vérifiées</li>
            <li>🌙 Mode OLED Noir Absolu inclus</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
