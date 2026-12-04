import React from 'react';
import { MapPin, Play, X } from 'lucide-react';
import {
  DEFAULT_PRAYER_TIMES,
  DhikrRoutine,
  POST_SALAH_ROUTINE
} from '../../data/dhikrLibrary';

interface PrayersDrawerProps {
  isOled: boolean;
  onClose: () => void;
  onStartRoutine: (routine: DhikrRoutine) => void;
}

export const PrayersDrawer: React.FC<PrayersDrawerProps> = ({
  isOled,
  onClose,
  onStartRoutine
}) => {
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
            <h2 className="text-base font-semibold">Prières & Horaires</h2>
            <p className="text-xs opacity-50 flex items-center gap-1 mt-0.5">
              <MapPin size={12} className="text-[#a67c52]" /> Paris, France
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-stone-500/10">
            <X size={18} />
          </button>
        </div>

        {/* Quick Action: Routine Post-Prière */}
        <button
          onClick={() => onStartRoutine(POST_SALAH_ROUTINE)}
          className="w-full bg-gradient-to-r from-[#a67c52] to-[#8c653f] text-white rounded-2xl p-4 flex items-center justify-between shadow-lg active:scale-95 transition-transform"
        >
          <div className="text-left">
            <span className="text-[9px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
              Dhikr Post-Salah
            </span>
            <h3 className="font-bold text-sm mt-1">Lancer le Tasbih de Prière</h3>
            <p className="text-[10px] opacity-90 mt-0.5">
              33x SubhanAllah, 33x Alhamdu, 33x Allahu Akbar, 1x La ilaha
            </p>
          </div>
          <div className="bg-white/20 p-2.5 rounded-full backdrop-blur-sm">
            <Play size={18} fill="currentColor" />
          </div>
        </button>

        {/* Horaires de prière */}
        <div className="space-y-2 mt-1">
          <span className="text-[10px] font-mono uppercase tracking-widest opacity-50 px-1">
            Horaires du Jour
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {DEFAULT_PRAYER_TIMES.map((p) => (
              <div
                key={p.name}
                className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                  p.isNext
                    ? isOled
                      ? 'bg-[#1a1714] border-[#a67c52] shadow-sm'
                      : 'bg-[#faf5eb] border-[#a67c52] shadow-sm'
                    : isOled
                      ? 'bg-[#111] border-[#222]'
                      : 'bg-stone-50 border-stone-200'
                }`}
              >
                <div>
                  <span className={`text-xs font-semibold ${p.isNext ? 'text-[#a67c52]' : 'opacity-80'}`}>
                    {p.name}
                  </span>
                  {p.isNext && (
                    <span className="block text-[9px] font-mono text-[#a67c52] font-semibold">
                      Prochaine
                    </span>
                  )}
                </div>
                <span className="font-mono text-sm font-bold tracking-tight">{p.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
