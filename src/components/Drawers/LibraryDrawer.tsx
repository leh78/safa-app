import React, { useState } from 'react';
import { Play, Plus, Trash2, Volume2, X } from 'lucide-react';
import {
  DHIKR_LIBRARY,
  DhikrItem,
  DhikrRoutine,
  POST_SALAH_ROUTINE,
  RoutineStep
} from '../../data/dhikrLibrary';

interface LibraryDrawerProps {
  isOled: boolean;
  currentDhikr: DhikrItem;
  activeRoutine: DhikrRoutine | null;
  customRoutines: DhikrRoutine[];
  onClose: () => void;
  onStartRoutine: (routine: DhikrRoutine) => void;
  onCreateCustomRoutine: (routine: DhikrRoutine) => void;
  onDeleteCustomRoutine: (id: string, e?: React.MouseEvent) => void;
  onSelectDhikr: (item: DhikrItem) => void;
  onSpeakArabic: (text: string, e?: React.MouseEvent) => void;
}

export const LibraryDrawer: React.FC<LibraryDrawerProps> = ({
  isOled,
  currentDhikr,
  activeRoutine,
  customRoutines,
  onClose,
  onStartRoutine,
  onCreateCustomRoutine,
  onDeleteCustomRoutine,
  onSelectDhikr,
  onSpeakArabic
}) => {
  const [isCreatingRoutine, setIsCreatingRoutine] = useState(false);
  const [newRoutineTitle, setNewRoutineTitle] = useState('');
  const [newRoutineSteps, setNewRoutineSteps] = useState<RoutineStep[]>([
    { dhikrId: 'subhanallah', target: 33 },
    { dhikrId: 'alhamdulillah', target: 33 },
    { dhikrId: 'allahuakbar', target: 33 }
  ]);

  const handleSaveCustomRoutine = () => {
    if (!newRoutineTitle.trim() || newRoutineSteps.length === 0) return;
    const routineObj: DhikrRoutine = {
      id: 'custom_' + Date.now(),
      title: newRoutineTitle.trim(),
      steps: newRoutineSteps
    };
    onCreateCustomRoutine(routineObj);
    setNewRoutineTitle('');
    setNewRoutineSteps([
      { dhikrId: 'subhanallah', target: 33 },
      { dhikrId: 'alhamdulillah', target: 33 },
      { dhikrId: 'allahuakbar', target: 33 }
    ]);
    setIsCreatingRoutine(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm interactive-control"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-t-3xl max-h-[85dvh] flex flex-col overflow-hidden shadow-2xl drawer-content touch-pan-y ${
          isOled ? 'bg-[#0a0a0a] text-stone-200 border-t border-[#222]' : 'bg-white text-stone-800'
        }`}
      >
        <div className="p-5 border-b flex justify-between items-center border-inherit">
          <div>
            <h2 className="text-base font-semibold">Bibliothèque & Routines</h2>
            <p className="text-xs opacity-50">Sélectionnez une invocation ou lancez une routine</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-stone-500/10">
            <X size={18} />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {/* ROUTINE POST-SALAH STANDARD */}
          <button
            onClick={() => onStartRoutine(POST_SALAH_ROUTINE)}
            className="w-full bg-gradient-to-r from-[#a67c52] to-[#8c653f] text-white rounded-2xl p-4 flex items-center justify-between shadow-lg active:scale-95 transition-transform"
          >
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                  Prédéfini
                </span>
                <h3 className="font-bold text-sm">Routine Post-Prière</h3>
              </div>
              <p className="text-[10px] opacity-90 font-medium mt-1">
                33x SubhanAllah, 33x Alhamdu, 33x Allahu, 1x La ilaha
              </p>
            </div>
            <div className="bg-white/20 p-2.5 rounded-full backdrop-blur-sm">
              <Play size={18} fill="currentColor" />
            </div>
          </button>

          {/* CUSTOM ROUTINES SECTION */}
          {customRoutines.length > 0 && (
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-mono uppercase tracking-widest opacity-50 px-1">
                Vos Routines Sur-Mesure
              </span>
              {customRoutines.map((routine) => (
                <div
                  key={routine.id}
                  onClick={() => onStartRoutine(routine)}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all active:scale-95 ${
                    isOled
                      ? 'bg-[#121212] border-[#2a2a2a] hover:border-[#a67c52]'
                      : 'bg-[#faf8f5] border-[#e8e3d8] hover:border-[#a67c52]'
                  }`}
                >
                  <div className="text-left">
                    <h4 className="font-semibold text-xs text-[#a67c52]">{routine.title}</h4>
                    <p className="text-[10px] opacity-60 mt-0.5">
                      {routine.steps.length} étapes ({routine.steps.map((s) => s.target).join(', ')})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => onDeleteCustomRoutine(routine.id, e)}
                      className="p-1.5 rounded-full text-stone-400 hover:text-red-500 hover:bg-stone-500/10"
                    >
                      <Trash2 size={14} />
                    </button>
                    <div
                      className={`p-2 rounded-full ${
                        isOled ? 'bg-[#222] text-[#a67c52]' : 'bg-[#efece4] text-[#8c7355]'
                      }`}
                    >
                      <Play size={14} fill="currentColor" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* BUTTON TO CREATE CUSTOM ROUTINE */}
          {!isCreatingRoutine ? (
            <button
              onClick={() => setIsCreatingRoutine(true)}
              className={`w-full py-3 px-4 rounded-2xl border border-dashed flex items-center justify-center gap-2 text-xs font-semibold transition-all ${
                isOled
                  ? 'border-[#333] text-[#a67c52] hover:bg-[#111]'
                  : 'border-stone-300 text-[#8c7355] hover:bg-stone-50'
              }`}
            >
              <Plus size={16} />
              <span>+ Créer une routine sur-mesure</span>
            </button>
          ) : (
            <div
              className={`p-4 rounded-2xl border space-y-3 ${
                isOled ? 'bg-[#111] border-[#333]' : 'bg-[#f7f5f0] border-[#e2dcce]'
              }`}
            >
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-[#a67c52] uppercase tracking-wider">
                  Nouvelle Routine
                </h4>
                <button
                  onClick={() => setIsCreatingRoutine(false)}
                  className="text-stone-400 hover:text-stone-600"
                >
                  <X size={16} />
                </button>
              </div>

              <input
                type="text"
                placeholder="Titre de la routine (ex: Wird du Soir)"
                value={newRoutineTitle}
                onChange={(e) => setNewRoutineTitle(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                  isOled ? 'bg-black border-[#222] text-white' : 'bg-white border-[#e2dcce] text-stone-800'
                }`}
              />

              <div className="space-y-2">
                <span className="text-[10px] font-mono opacity-60">Étapes de la routine :</span>
                {newRoutineSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={step.dhikrId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewRoutineSteps((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, dhikrId: val } : s))
                        );
                      }}
                      className={`flex-1 px-2 py-1.5 rounded-xl text-xs border outline-none ${
                        isOled
                          ? 'bg-black border-[#222] text-white'
                          : 'bg-white border-[#e2dcce] text-stone-800'
                      }`}
                    >
                      {DHIKR_LIBRARY.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.title}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      max="1000"
                      value={step.target}
                      onChange={(e) => {
                        const parsed = parseInt(e.target.value, 10);
                        const val = Number.isFinite(parsed)
                          ? Math.min(1000, Math.max(1, parsed))
                          : 1;
                        setNewRoutineSteps((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, target: val } : s))
                        );
                      }}
                      className={`w-16 px-2 py-1.5 rounded-xl text-xs border text-center outline-none font-mono ${
                        isOled
                          ? 'bg-black border-[#222] text-white'
                          : 'bg-white border-[#e2dcce] text-stone-800'
                      }`}
                    />
                    {newRoutineSteps.length > 1 && (
                      <button
                        onClick={() =>
                          setNewRoutineSteps((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1 text-stone-400 hover:text-red-500"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}

                {newRoutineSteps.length < 10 && (
                  <button
                    onClick={() =>
                      setNewRoutineSteps((prev) => [...prev, { dhikrId: 'subhanallah', target: 33 }])
                    }
                    className="text-[11px] text-[#a67c52] font-semibold hover:underline block pt-1"
                  >
                    + Ajouter une étape
                  </button>
                )}
              </div>

              <button
                onClick={handleSaveCustomRoutine}
                disabled={!newRoutineTitle.trim()}
                className="w-full py-2 bg-[#a67c52] text-white rounded-xl text-xs font-bold disabled:opacity-40"
              >
                Sauvegarder la Routine
              </button>
            </div>
          )}

          <hr className="border-stone-500/10 my-2" />

          {/* INDIVIDUAL DHIKR LIST */}
          <span className="text-[10px] font-mono uppercase tracking-widest opacity-50 px-1 block pt-1">
            Toutes les Invocations
          </span>

          {DHIKR_LIBRARY.map((item) => {
            const isSelected = currentDhikr.id === item.id && !activeRoutine;
            return (
              <div
                key={item.id}
                onClick={() => onSelectDhikr(item)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 relative ${
                  isSelected
                    ? isOled
                      ? 'bg-[#151515] border-[#a67c52] shadow-lg'
                      : 'bg-[#f7f3ea] border-[#a68a68] shadow-md'
                    : isOled
                      ? 'bg-[#111] border-[#222] hover:border-[#333]'
                      : 'bg-stone-50 border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-stone-500/10 uppercase tracking-wider">
                      {item.category}
                    </span>
                    <h3 className="font-semibold text-sm mt-1">{item.title}</h3>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-2xl font-serif dir-rtl font-bold tracking-wide">
                      {item.arabic}
                    </span>
                    <button
                      onClick={(e) => onSpeakArabic(item.arabic, e)}
                      className="mt-1 p-1 rounded-full text-[#a67c52] hover:bg-stone-500/10"
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                </div>

                <p className="text-xs font-semibold text-[#a67c52]">{item.phonetic}</p>
                <p className="text-xs font-medium opacity-90 font-serif">« {item.translation} »</p>

                <div className="flex justify-between items-center pt-2 border-t border-stone-500/10 text-[11px] opacity-60">
                  <span className="font-mono italic">{item.reference}</span>
                  <span className="font-mono font-bold text-[#a67c52]">
                    Cible: {item.defaultTarget}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
