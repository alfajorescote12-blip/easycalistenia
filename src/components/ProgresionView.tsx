import { useState } from 'react';
import type { LeverageOption, PatternId, ProgressionPattern } from '../types';
import { playTap } from '../utils/soundEffects';

interface ProgresionViewProps {
  patterns: Record<PatternId, ProgressionPattern>;
  checkedCriteria: Record<string, boolean>;
  selectedLever: LeverageOption;
  onToggleCriterion: (criterionId: string) => void;
  onSelectLever: (lever: LeverageOption) => void;
  onValidateLevel: (patternId: PatternId, levelNumber: number) => void;
}

const PATTERN_ORDER: PatternId[] = ['empuje', 'tiron', 'sentadilla', 'fondo', 'core'];

export function ProgresionView({
  patterns,
  checkedCriteria,
  selectedLever,
  onToggleCriterion,
  onSelectLever,
  onValidateLevel,
}: ProgresionViewProps) {
  const [activePatternId, setActivePatternId] = useState<PatternId>('tiron');
  const [selectedLevelNumber, setSelectedLevelNumber] = useState<number>(4);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const pattern = patterns[activePatternId];
  const selectedLevel =
    pattern.levels.find((l) => l.level === selectedLevelNumber) ?? pattern.levels[3];

  const handleSelectPattern = (id: PatternId) => {
    playTap();
    setActivePatternId(id);
    const activeLvl = patterns[id].levels.find((l) => l.status === 'active');
    setSelectedLevelNumber(activeLvl ? activeLvl.level : 4);
  };

  const completedCriteriaCount = selectedLevel.criteria.filter(
    (c) => checkedCriteria[c.id]
  ).length;
  const allCriteriaMet = completedCriteriaCount === selectedLevel.criteria.length;

  return (
    <div className="flex flex-col gap-6">
      {/* Pattern Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {PATTERN_ORDER.map((id) => {
          const item = patterns[id];
          const isActive = id === activePatternId;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectPattern(id)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest border border-surface-container-highest text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tree Info Banner */}
      <section className="flex flex-col gap-2 bg-surface-container-lowest p-5 sm:p-6 rounded-2xl border border-surface-container-highest shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs text-secondary uppercase tracking-wider font-bold">
              Camino de Progresión Paso a Paso
            </span>
            <h2 className="text-xl font-bold text-on-surface font-display">
              {pattern.treeTitle}
            </h2>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs flex items-center gap-1.5 font-semibold whitespace-nowrap shrink-0">
            <span className="material-symbols-outlined text-[16px]">psychology</span>
            <span>{pattern.autonomyLabel}</span>
          </div>
        </div>
        <p className="text-sm text-on-surface-variant leading-relaxed">{pattern.description}</p>
      </section>

      {/* Two-Column Desktop Split: Levels Timeline + Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Levels Timeline */}
        <section className="lg:col-span-6 flex flex-col relative pl-7 gap-3.5">
          <div
            aria-hidden="true"
            className="absolute left-3 top-4 bottom-4 w-0.5 bg-surface-container-highest"
          />
          {pattern.levels.map((lvl) => {
            const isSelected = lvl.level === selectedLevel.level;
            const isCompleted = lvl.status === 'completed';
            const isActive = lvl.status === 'active';
            const isLocked = lvl.status === 'locked';

            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => setSelectedLevelNumber(lvl.level)}
                className={`relative w-full text-left flex items-center gap-4 p-4 rounded-2xl transition-all ${
                  isSelected
                    ? 'bg-surface-container-lowest border-2 border-secondary shadow-md'
                    : isLocked
                      ? 'bg-surface-container-low/70 border border-surface-container-highest opacity-75 hover:opacity-95'
                      : 'bg-surface-container-lowest border border-surface-container-highest shadow-xs hover:border-secondary/50'
                }`}
              >
                <div
                  className={`absolute -left-7 w-6 h-6 rounded-full flex items-center justify-center text-xs shadow-xs ${
                    isCompleted
                      ? 'bg-secondary text-on-secondary'
                      : isActive
                        ? 'bg-secondary text-on-secondary ring-4 ring-secondary/20'
                        : 'bg-surface-container-highest text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {isCompleted ? 'check' : isActive ? 'star' : 'lock'}
                  </span>
                </div>

                <div className="flex-grow flex items-center justify-between gap-3 min-w-0">
                  <div className="min-w-0">
                    <span
                      className={`text-xs font-semibold block ${
                        isActive ? 'text-secondary font-bold' : 'text-on-surface-variant'
                      }`}
                    >
                      Nivel {lvl.level} {isActive ? '(Activo)' : ''}
                    </span>
                    <span
                      className={`text-base sm:text-lg font-bold font-display truncate block ${
                        isLocked ? 'text-on-surface-variant' : 'text-on-surface'
                      }`}
                    >
                      {lvl.name}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums ${
                      isActive
                        ? 'bg-secondary text-on-secondary shadow-xs'
                        : isCompleted
                          ? 'bg-surface-container-low text-secondary'
                          : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {lvl.targetLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Detail Card: Execution Criteria & Biomechanical Leverage */}
        <section className="lg:col-span-6 flex flex-col gap-5 bg-surface-container-lowest p-6 rounded-2xl border border-surface-container-highest shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary border border-secondary/20 shrink-0">
                <span className="material-symbols-outlined text-[22px]">verified</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-on-surface font-display">
                  Puntos Clave de Postura
                </h3>
                <span className="text-sm text-on-surface-variant">
                  Nivel {selectedLevel.level}: {selectedLevel.name}
                </span>
              </div>
            </div>
            <span className="text-xs text-secondary bg-secondary/10 border border-secondary/20 px-2.5 py-1 rounded-full font-semibold whitespace-nowrap shrink-0">
              Revisión Honesta
            </span>
          </div>

          {/* Execution Demonstration Photo & Cues */}
          <div className="flex flex-col gap-2.5">
            <div className="relative rounded-2xl overflow-hidden bg-surface-container-low border border-surface-container-highest aspect-video">
              {brokenImages[pattern.id] ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-5 text-center text-on-surface-variant">
                  <span className="material-symbols-outlined text-[34px] text-secondary">
                    accessibility_new
                  </span>
                  <span className="text-sm font-bold text-on-surface">{pattern.treeTitle}</span>
                  <span className="text-xs">Demostración técnica de {pattern.label}</span>
                </div>
              ) : (
                <img
                  src={pattern.demoImageUrl}
                  alt={`Demostración técnica de ${pattern.label}: ${selectedLevel.name}`}
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenImages((prev) => ({ ...prev, [pattern.id]: true }))}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3.5 flex items-end justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                    Demostración Visual · {pattern.label}
                  </span>
                  <span className="text-sm font-bold text-white">
                    Nivel {selectedLevel.level}: {selectedLevel.name}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-xs text-white text-xs font-bold tabular-nums whitespace-nowrap">
                  {selectedLevel.targetLabel}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {pattern.executionSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="bg-surface-container-low px-3 py-2 rounded-xl border border-surface-container-highest text-xs font-medium text-on-surface leading-snug"
                >
                  {step}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {selectedLevel.criteria.map((criterion) => {
              const checked = Boolean(checkedCriteria[criterion.id]);
              return (
                <label
                  key={criterion.id}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low border border-surface-container-highest cursor-pointer hover:border-secondary/40 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCriterion(criterion.id)}
                    className="mt-0.5 w-5 h-5 accent-secondary rounded shrink-0 cursor-pointer"
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-on-surface">
                      {criterion.title}
                    </span>
                    <span className="text-xs text-on-surface-variant leading-relaxed mt-0.5">
                      {criterion.detail}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <span className="text-xs text-on-surface-variant uppercase tracking-wider font-bold">
              Nivel de Ayuda (Bandas Elásticas)
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'ninguna', label: 'Sin Banda', icon: 'fitness_center' },
                  { id: 'media', label: 'Banda Media', icon: 'settings_accessibility' },
                  { id: 'pesada', label: 'Banda Pesada', icon: 'anchor' },
                ] as const
              ).map((lever) => {
                const isActive = selectedLever === lever.id;
                return (
                  <button
                    key={lever.id}
                    type="button"
                    onClick={() => onSelectLever(lever.id)}
                    className={`min-h-[68px] p-2.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all ${
                      isActive
                        ? 'bg-secondary text-on-secondary shadow-sm'
                        : 'bg-surface-container-low border border-surface-container-highest text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        isActive ? 'text-on-secondary' : 'text-secondary'
                      }`}
                    >
                      {lever.icon}
                    </span>
                    <span className="whitespace-nowrap">{lever.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onValidateLevel(activePatternId, selectedLevel.level)}
            className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-primary text-on-primary text-sm font-bold flex items-center justify-center gap-2 shadow-md hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-secondary-fixed-dim text-[20px]">
              task_alt
            </span>
            <span>
              {allCriteriaMet
                ? 'Confirmar Nivel Dominado'
                : `Confirmar (${completedCriteriaCount}/${selectedLevel.criteria.length} puntos)`}
            </span>
          </button>
        </section>
      </div>
    </div>
  );
}
