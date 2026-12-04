import React from 'react';
import { X } from 'lucide-react';

interface StatsDrawerProps {
  isOled: boolean;
  todayTotal: number;
  allTimeTotal: number;
  onClose: () => void;
}

export const StatsDrawer: React.FC<StatsDrawerProps> = ({
  isOled,
  todayTotal,
  allTimeTotal,
  onClose
}) => {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm interactive-control"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-t-3xl max-h-[85dvh] p-6 flex flex-col gap-5 overflow-y-auto drawer-content touch-pan-y ${
          isOled ? 'bg-[#0a0a0a] text-stone-200 border-t border-[#222]' : 'bg-white text-stone-800'
        }`}
      >
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-base font-semibold">Statistiques & Récapitulatif</h2>
            <p className="text-xs opacity-50">Votre régularité au quotidien</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-stone-500/10">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div
            className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center ${
              isOled ? 'bg-[#111] border-[#222]' : 'bg-stone-50 border-stone-200'
            }`}
          >
            <span className="text-xs opacity-50 uppercase tracking-wider font-mono">
              Aujourd'hui
            </span>
            <span className="text-3xl font-light font-mono mt-1 text-[#a67c52]">{todayTotal}</span>
          </div>

          <div
            className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center ${
              isOled ? 'bg-[#111] border-[#222]' : 'bg-stone-50 border-stone-200'
            }`}
          >
            <span className="text-xs opacity-50 uppercase tracking-wider font-mono">
              Total Cumulé
            </span>
            <span className="text-3xl font-light font-mono mt-1 text-[#a67c52]">
              {allTimeTotal}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
