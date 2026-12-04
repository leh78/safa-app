import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  Info,
  Moon,
  Palette,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Vibrate,
  VibrateOff,
  Volume2,
  VolumeX
} from 'lucide-react';
import { DhikrItem, DhikrRoutine, getDhikrById } from './data/dhikrLibrary';
import { audioHaptics } from './services/audioHaptics';
import { initKeepAwake, syncStatusBarTheme } from './services/nativePlatform';
import {
  AppTheme,
  BeadMaterial,
  DhikrHistory,
  getLocalDateKey,
  storage
} from './services/storage';
import { TasbihSVG } from './components/TasbihSVG';
import {
  AboutDrawer,
  DrawerType,
  LibraryDrawer,
  PrayersDrawer,
  StatsDrawer
} from './components/Drawers';

export default function App() {
  const [count, setCount] = useState<number>(() => storage.getCount());
  const countRef = useRef<number>(count);
  const isTransitioningRef = useRef<boolean>(false);

  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeRoutine, setActiveRoutine] = useState<DhikrRoutine | null>(() =>
    storage.getActiveRoutine()
  );
  const [routineIndex, setRoutineIndex] = useState<number>(() => storage.getRoutineIndex());
  const [customRoutines, setCustomRoutines] = useState<DhikrRoutine[]>(() =>
    storage.getCustomRoutines()
  );
  const [currentDhikr, setCurrentDhikr] = useState<DhikrItem>(() => storage.getInitialDhikr());
  const [target, setTarget] = useState<number>(() => storage.getInitialTarget());
  const [beadMaterial, setBeadMaterial] = useState<BeadMaterial>(() => storage.getBeadMaterial());
  const [theme, setTheme] = useState<AppTheme>(() => storage.getTheme());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => storage.getSoundEnabled());
  const [vibrateEnabled, setVibrateEnabled] = useState<boolean>(() => storage.getVibrateEnabled());
  const [history, setHistory] = useState<DhikrHistory>(() => storage.getHistory());

  const [activeDrawer, setActiveDrawer] = useState<DrawerType>(null);
  const [isTapAnimating, setIsTapAnimating] = useState<boolean>(false);
  const [beadAngle, setBeadAngle] = useState<number>(0);
  const [stepFlash, setStepFlash] = useState<boolean>(false);
  const [showCompletionToast, setShowCompletionToast] = useState<boolean>(false);

  const clearPendingRoutineTimers = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (flashTimerRef.current !== null) {
      clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    isTransitioningRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) clearTimeout(tapTimerRef.current);
      if (flashTimerRef.current !== null) clearTimeout(flashTimerRef.current);
      if (transitionTimerRef.current !== null) clearTimeout(transitionTimerRef.current);
      if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    countRef.current = count;
  }, [count]);

  useEffect(() => {
    void initKeepAwake();
  }, []);

  useEffect(() => {
    void syncStatusBarTheme(theme);
  }, [theme]);

  useEffect(() => {
    storage.saveAll({
      count,
      dhikrId: currentDhikr.id,
      target,
      theme,
      beadMaterial,
      soundEnabled,
      vibrateEnabled,
      history,
      activeRoutine,
      routineIndex,
      customRoutines
    });
  }, [
    count,
    currentDhikr,
    target,
    theme,
    beadMaterial,
    soundEnabled,
    vibrateEnabled,
    history,
    activeRoutine,
    routineIndex,
    customRoutines
  ]);

  const triggerStepFlash = useCallback(() => {
    if (flashTimerRef.current !== null) {
      clearTimeout(flashTimerRef.current);
    }
    setStepFlash(true);
    flashTimerRef.current = setTimeout(() => {
      setStepFlash(false);
      flashTimerRef.current = null;
    }, 500);
  }, []);

  const recordCount = useCallback(() => {
    const today = getLocalDateKey();
    setHistory((prev) => ({ ...prev, [today]: (prev[today] || 0) + 1 }));
  }, []);

  const triggerHapticIfEnabled = useCallback(
    (isTargetReached = false) => {
      if (!vibrateEnabled) return;
      void audioHaptics.triggerHaptic(isTargetReached);
    },
    [vibrateEnabled]
  );

  const handleReset = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    clearPendingRoutineTimers();
    setStepFlash(false);
    countRef.current = 0;
    setCount(0);
    setActiveRoutine(null);
    setRoutineIndex(0);
    if (soundEnabled) audioHaptics.playBeadClinkSound(true, beadMaterial);
    triggerHapticIfEnabled(true);
  };

  const handleIncrement = (e?: React.MouseEvent) => {
    if (e) {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('button, .interactive-control, .drawer-content')) return;
    }
    if (isTransitioningRef.current) return;

    const nextCount = countRef.current + 1;
    countRef.current = nextCount;
    const isGoalReached = target > 0 && nextCount === target;

    setBeadAngle((prev) => (prev + 360 / 33) % 360);
    if (tapTimerRef.current !== null) {
      clearTimeout(tapTimerRef.current);
    }
    setIsTapAnimating(true);
    tapTimerRef.current = setTimeout(() => {
      setIsTapAnimating(false);
      tapTimerRef.current = null;
    }, 140);

    if (activeRoutine && isGoalReached) {
      isTransitioningRef.current = true;
      const routineSnapshot = activeRoutine;
      const indexSnapshot = routineIndex;

      setCount(nextCount);
      recordCount();
      if (soundEnabled) audioHaptics.playBeadClinkSound(true, beadMaterial);
      triggerHapticIfEnabled(true);
      triggerStepFlash();

      if (indexSnapshot < routineSnapshot.steps.length - 1) {
        transitionTimerRef.current = setTimeout(() => {
          transitionTimerRef.current = null;
          const nextIdx = indexSnapshot + 1;
          const nextStep = routineSnapshot.steps[nextIdx];
          setRoutineIndex(nextIdx);
          const nextDhikr = getDhikrById(nextStep.dhikrId);
          if (nextDhikr) setCurrentDhikr(nextDhikr);
          setTarget(nextStep.target);
          countRef.current = 0;
          setCount(0);
          isTransitioningRef.current = false;
        }, 600);
      } else {
        transitionTimerRef.current = setTimeout(() => {
          transitionTimerRef.current = null;
          setShowCompletionToast(true);
          setActiveRoutine(null);
          setRoutineIndex(0);
          countRef.current = 0;
          setCount(0);
          isTransitioningRef.current = false;

          if (toastTimerRef.current !== null) {
            clearTimeout(toastTimerRef.current);
          }
          toastTimerRef.current = setTimeout(() => {
            setShowCompletionToast(false);
            toastTimerRef.current = null;
          }, 3200);
        }, 600);
      }
      return;
    }

    const isCycleGoalReached = target > 0 && nextCount % target === 0;
    setCount(nextCount);
    recordCount();
    if (soundEnabled) audioHaptics.playBeadClinkSound(isCycleGoalReached, beadMaterial);
    triggerHapticIfEnabled(isCycleGoalReached);
  };

  const handleIncrementRef = useRef(handleIncrement);
  handleIncrementRef.current = handleIncrement;

  const activeDrawerRef = useRef(activeDrawer);
  activeDrawerRef.current = activeDrawer;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || activeDrawerRef.current) return;
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (
        activeTag === 'BUTTON' ||
        activeTag === 'INPUT' ||
        activeTag === 'SELECT' ||
        activeTag === 'TEXTAREA'
      ) {
        return;
      }
      e.preventDefault();
      handleIncrementRef.current();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const speakArabic = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    audioHaptics.speakArabic(text);
  };

  const startRoutine = (routineObj: DhikrRoutine) => {
    clearPendingRoutineTimers();
    setActiveRoutine(routineObj);
    setRoutineIndex(0);
    const firstStep = routineObj.steps[0];
    const firstDhikr = getDhikrById(firstStep.dhikrId);
    if (firstDhikr) setCurrentDhikr(firstDhikr);
    setTarget(firstStep.target);
    countRef.current = 0;
    setCount(0);
    setActiveDrawer(null);
    triggerStepFlash();
  };

  const handleCreateCustomRoutine = (routineObj: DhikrRoutine) => {
    setCustomRoutines((prev) => [...prev, routineObj]);
  };

  const deleteCustomRoutine = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCustomRoutines((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSelectDhikr = (item: DhikrItem) => {
    clearPendingRoutineTimers();
    setStepFlash(false);
    setCurrentDhikr(item);
    setTarget(item.defaultTarget);
    setActiveRoutine(null);
    countRef.current = 0;
    setCount(0);
    setActiveDrawer(null);
  };

  const todayKey = getLocalDateKey();
  const todayTotal = history[todayKey] || 0;
  const allTimeTotal = Object.values(history).reduce((sum, val) => sum + (val || 0), 0);

  const isOled = theme === 'oled';
  const isGoalAchieved = target > 0 && count > 0 && count % target === 0;

  return (
    <div
      onClick={handleIncrement}
      className={`h-[100dvh] max-h-[100dvh] w-full flex flex-col justify-between items-center select-none touch-none transition-colors duration-500 overflow-hidden relative font-sans ${
        isOled ? 'bg-black text-[#e5e0d8]' : 'bg-[#f7f5f0] text-[#3d352e]'
      }`}
    >
      <div
        className="absolute inset-0 pointer-events-none opacity-50"
        style={{
          backgroundImage: isOled
            ? 'none'
            : 'radial-gradient(circle at 50% 38%, rgba(222, 214, 197, 0.5) 0%, transparent 70%)'
        }}
      />

      {showCompletionToast && (
        <div className="absolute top-16 z-50 animate-bounce bg-[#a67c52] text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-2 border border-white/20 backdrop-blur-md max-w-[92vw]">
          <Sparkles size={18} className="text-amber-200 shrink-0" />
          <span className="text-xs font-medium tracking-wide truncate">
            Routine accomplie ! Qu'Allah accepte. ✨
          </span>
        </div>
      )}

      {/* HEADER */}
      <header className="w-full max-w-md px-4 sm:px-6 pt-3 sm:pt-5 pb-1.5 sm:pb-2 shrink-0 flex justify-between items-center z-10 interactive-control">
        <div className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-sm overflow-hidden shrink-0 ${
              isOled
                ? 'bg-[#111] text-[#c7bfa9] border border-[#222]'
                : 'bg-[#efece4] text-[#8c7355] border border-[#e2dcce]'
            }`}
          >
            <img src="/logo.png" alt="Logo Safa" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-lg font-serif font-bold tracking-wide opacity-90">Safa</h1>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            onClick={() => {
              const materials: BeadMaterial[] = ['beige', 'ivory', 'terracotta'];
              const nextMat = materials[(materials.indexOf(beadMaterial) + 1) % materials.length];
              setBeadMaterial(nextMat);
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-full transition-all active:scale-90 flex items-center gap-1.5 text-xs font-mono border ${
              isOled
                ? 'bg-[#111] border-[#222] text-[#d9ceb8] hover:bg-[#1a1a1a]'
                : 'bg-[#efece4] border-[#e2dcce] text-[#5c4c38] hover:bg-[#e5e0d4]'
            }`}
          >
            <Palette size={14} className="text-[#8c7355]" />
            <span className="capitalize text-[10px] font-semibold">
              {beadMaterial === 'beige' ? 'Beige' : beadMaterial === 'ivory' ? 'Ivoire' : 'Terre'}
            </span>
          </button>

          <button
            onClick={() => setVibrateEnabled(!vibrateEnabled)}
            title={vibrateEnabled ? 'Vibration activée' : 'Vibration désactivée'}
            className={`p-2 sm:p-2.5 rounded-full transition-all active:scale-90 ${
              vibrateEnabled
                ? 'text-[#a67c52]'
                : isOled
                  ? 'text-stone-600'
                  : 'text-stone-400 opacity-40'
            }`}
          >
            {vibrateEnabled ? <Vibrate size={18} /> : <VibrateOff size={18} />}
          </button>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Son activé' : 'Silencieux'}
            className={`p-2 sm:p-2.5 rounded-full transition-all active:scale-90 ${
              soundEnabled
                ? 'text-[#a67c52]'
                : isOled
                  ? 'text-stone-600'
                  : 'text-stone-400 opacity-40'
            }`}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button
            onClick={() => setTheme(isOled ? 'light' : 'oled')}
            title={isOled ? 'Mode Clair' : 'Mode OLED'}
            className={`p-2 sm:p-2.5 rounded-full transition-all active:scale-90 ${
              isOled ? 'text-[#a67c52]' : 'text-stone-700'
            }`}
          >
            {isOled ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* MAIN VIEW */}
      <main className="flex-1 min-h-0 w-full max-w-md flex flex-col items-center justify-between px-4 py-1.5 sm:py-2 relative z-0">
        <div
          onClick={() => setActiveDrawer('library')}
          className={`interactive-control shrink-0 ${
            activeRoutine ? 'mt-2.5 pt-4 sm:pt-5 pb-2.5 sm:pb-3' : 'mt-1 py-2.5 sm:py-3'
          } px-4 sm:px-5 rounded-2xl flex flex-col items-center gap-0.5 sm:gap-1 cursor-pointer transition-all duration-300 border text-center min-w-[240px] max-w-[92%] relative ${
            stepFlash
              ? 'scale-105 border-[#a67c52] shadow-[0_0_25px_rgba(166,124,82,0.4)]'
              : isOled
                ? 'bg-[#0a0a0a]/90 border-[#222] shadow-[0_4px_20px_rgba(0,0,0,0.5)]'
                : 'bg-white/80 border-[#e8e3d8] hover:border-stone-400 shadow-xl shadow-stone-200/50'
          } backdrop-blur-md active:scale-95`}
        >
          {activeRoutine && (
            <div className="absolute -top-3 max-w-[86vw] sm:max-w-[360px] whitespace-nowrap bg-[#a67c52] text-white text-[9px] uppercase tracking-widest px-3 py-1 rounded-full font-bold flex items-center gap-1 shadow-md animate-pulse">
              <CheckCircle2 size={10} className="shrink-0" />
              <span className="truncate">{activeRoutine.title}</span>
              <span className="shrink-0">
                ({routineIndex + 1}/{activeRoutine.steps.length})
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest font-semibold opacity-60">
              Dhikr en cours
            </span>
            <Sparkles size={12} className="text-[#a68a68]" />
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 my-0.5">
            <span className="text-xl sm:text-2xl font-serif font-bold tracking-wide dir-rtl leading-snug line-clamp-2">
              {currentDhikr.arabic}
            </span>
            <button
              onClick={(e) => speakArabic(currentDhikr.arabic, e)}
              className={`p-1.5 rounded-full transition-colors shrink-0 ${
                isOled
                  ? 'bg-[#1a1a1a] text-[#a67c52] hover:bg-[#333]'
                  : 'bg-[#f0ece1] text-[#8c7355] hover:bg-[#e6dfce]'
              }`}
              title="Écouter la prononciation"
            >
              <Play size={14} className="ml-0.5" />
            </button>
          </div>

          <span className="text-xs sm:text-sm font-semibold text-[#a67c52] leading-tight mb-0.5 line-clamp-2">
            {currentDhikr.phonetic}
          </span>
          <span className="text-[11px] font-medium opacity-70 mb-0.5 line-clamp-2">
            « {currentDhikr.translation} »
          </span>

          <span className="text-[9px] font-mono opacity-40 italic mt-0.5 border-t border-stone-500/20 pt-1 w-full text-center">
            {currentDhikr.reference}
          </span>
        </div>

        {/* TASBIH LOOP GRAPHIC */}
        <div className="relative w-full max-w-[340px] flex-1 min-h-[200px] max-h-[360px] flex items-center justify-center my-0.5 sm:my-1">
          <div
            className={`w-full h-full transition-transform duration-100 ${
              isTapAnimating ? 'scale-[0.98]' : 'scale-100'
            }`}
          >
            <TasbihSVG
              count={count}
              beadAngle={beadAngle}
              beadMaterial={beadMaterial}
              theme={theme}
            />
          </div>

          <div className="absolute top-[37%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none w-[170px]">
            <span className="text-[10px] tracking-widest uppercase font-mono opacity-50 text-center">
              {target > 0 ? `OBJECTIF: ${target}` : 'Mode Illimité'}
            </span>

            <span
              className={`text-4xl sm:text-5xl font-light font-mono tracking-tight my-0.5 sm:my-1 text-center transition-all ${
                isGoalAchieved
                  ? 'text-[#a67c52] scale-110 font-normal drop-shadow-md'
                  : 'opacity-95'
              }`}
            >
              {count}
            </span>

            {target > 0 && count >= target && !activeRoutine && (
              <span
                className={`text-[10px] font-semibold tracking-wider px-2.5 py-0.5 rounded-full mt-0.5 text-center ${
                  isOled ? 'bg-[#1a1a1a] text-[#d9ceb8]' : 'bg-[#efece4] text-[#5c4c38]'
                }`}
              >
                Tour {Math.floor(count / target)} ({count % target}/{target})
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center w-full shrink-0">
          <p className="text-[11px] opacity-40 font-mono tracking-wider animate-pulse text-center">
            Tapotez l'écran
          </p>

          {/* TARGET SELECTOR & RESET */}
          <div className="flex items-center justify-center gap-3 mt-1.5 sm:mt-2 interactive-control w-full max-w-xs">
            <div
              className={`flex items-center p-1 rounded-2xl border ${
                isOled ? 'bg-[#111] border-[#222]' : 'bg-white border-[#e8e3d8]'
              }`}
            >
              {[33, 99, 100, 0].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    clearPendingRoutineTimers();
                    setTarget(t);
                    setActiveRoutine(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all ${
                    target === t && !activeRoutine
                      ? isOled
                        ? 'bg-[#2a2a2a] text-[#d9ceb8] shadow-sm'
                        : 'bg-[#efece4] text-[#4a3f33] shadow-sm font-bold'
                      : 'opacity-50 hover:opacity-100'
                  }`}
                >
                  {t === 0 ? '∞' : t}
                </button>
              ))}
            </div>

            <button
              onClick={handleReset}
              title="Réinitialiser"
              className={`p-3 rounded-2xl border transition-all active:scale-90 flex items-center justify-center ${
                isOled
                  ? 'bg-[#111] border-[#222] text-stone-500 hover:text-red-400'
                  : 'bg-white border-[#e8e3d8] text-stone-400 hover:text-red-500'
              }`}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <nav
        className={`w-full max-w-md px-6 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:py-3.5 shrink-0 border-t z-10 interactive-control backdrop-blur-md transition-colors ${
          isOled ? 'bg-black/90 border-[#1a1a1a]' : 'bg-white/80 border-[#e8e3d8]'
        }`}
      >
        <div className="flex justify-around items-center">
          <button
            onClick={() => setActiveDrawer('library')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeDrawer === 'library' ? 'text-[#a67c52]' : 'opacity-50 hover:opacity-80'
            }`}
          >
            <BookOpen size={19} />
            <span className="text-[10px] font-medium tracking-wider">Invocations</span>
          </button>

          <button
            onClick={() => setActiveDrawer('prayers')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeDrawer === 'prayers' ? 'text-[#a67c52]' : 'opacity-50 hover:opacity-80'
            }`}
          >
            <Compass size={19} />
            <span className="text-[10px] font-medium tracking-wider">Prières</span>
          </button>

          <button
            onClick={() => setActiveDrawer('stats')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeDrawer === 'stats' ? 'text-[#a67c52]' : 'opacity-50 hover:opacity-80'
            }`}
          >
            <BarChart3 size={19} />
            <span className="text-[10px] font-medium tracking-wider">Statistiques</span>
          </button>

          <button
            onClick={() => setActiveDrawer('info')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeDrawer === 'info' ? 'text-[#a67c52]' : 'opacity-50 hover:opacity-80'
            }`}
          >
            <Info size={19} />
            <span className="text-[10px] font-medium tracking-wider">À propos</span>
          </button>
        </div>
      </nav>

      {/* DRAWERS */}
      {activeDrawer === 'prayers' && (
        <PrayersDrawer
          isOled={isOled}
          onClose={() => setActiveDrawer(null)}
          onStartRoutine={startRoutine}
        />
      )}

      {activeDrawer === 'library' && (
        <LibraryDrawer
          isOled={isOled}
          currentDhikr={currentDhikr}
          activeRoutine={activeRoutine}
          customRoutines={customRoutines}
          onClose={() => setActiveDrawer(null)}
          onStartRoutine={startRoutine}
          onCreateCustomRoutine={handleCreateCustomRoutine}
          onDeleteCustomRoutine={deleteCustomRoutine}
          onSelectDhikr={handleSelectDhikr}
          onSpeakArabic={speakArabic}
        />
      )}

      {activeDrawer === 'stats' && (
        <StatsDrawer
          isOled={isOled}
          todayTotal={todayTotal}
          allTimeTotal={allTimeTotal}
          onClose={() => setActiveDrawer(null)}
        />
      )}

      {activeDrawer === 'info' && (
        <AboutDrawer isOled={isOled} onClose={() => setActiveDrawer(null)} />
      )}
    </div>
  );
}
