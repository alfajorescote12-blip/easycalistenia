import { useState } from 'react';
import {
  FREQUENCY_EXPLANATIONS,
  MACROCYCLE_PHASES,
  MICRO_LEARNING_MODULES,
} from '../data/programData';
import { playTap } from '../utils/soundEffects';

interface EducarViewProps {
  weeklyFrequency: 3 | 4 | 5;
  completedModules: Record<string, boolean>;
  onSelectFrequency: (days: 3 | 4 | 5) => void;
  onToggleModuleCompleted: (moduleId: string) => void;
}

export function EducarView({
  weeklyFrequency,
  completedModules,
  onSelectFrequency,
  onToggleModuleCompleted,
}: EducarViewProps) {
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({
    'card-1': true,
  });

  const toggleCard = (id: string) => {
    playTap();
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = MICRO_LEARNING_MODULES.filter(
    (m) => completedModules[m.id]
  ).length;
  const freqInfo = FREQUENCY_EXPLANATIONS[weeklyFrequency];

  return (
    <div className="flex flex-col gap-6">
      {/* Intro Banner */}
      <section className="flex flex-col gap-2 bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-surface-container">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined material-symbols-filled text-secondary text-[22px]">
            psychology
          </span>
          <span className="text-xs text-secondary uppercase tracking-wider font-bold">
            Aprende a Cuidar tu Cuerpo
          </span>
        </div>
        <h2 className="text-2xl font-bold text-on-surface font-display">
          Entrena Entendiendo el Porqué
        </h2>
        <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed max-w-3xl">
          Cuando entiendes cómo funcionan tus músculos, tu descanso y tus articulaciones, disfrutas
          más el deporte, evitas lesiones y progresas a tu propio ritmo.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Micro-learning Scientific Cards (7 cols) */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-on-surface font-display">
              Guías Fáciles de Salud y Deporte
            </h3>
            <span className="text-xs text-secondary font-bold tabular-nums">
              {completedCount} / {MICRO_LEARNING_MODULES.length} Leídas
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {MICRO_LEARNING_MODULES.map((mod) => {
              const isOpen = Boolean(expandedCards[mod.id]);
              const isDone = Boolean(completedModules[mod.id]);

              return (
                <article
                  key={mod.id}
                  className="bg-surface-container-lowest rounded-2xl p-5 flex flex-col gap-3 shadow-xs border border-surface-container transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleCard(mod.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                        <span className="material-symbols-outlined text-[20px]">
                          {mod.icon}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-secondary font-bold">
                          {mod.category}
                          {isDone ? ' · Completado' : ''}
                        </span>
                        <h4 className="text-base sm:text-lg font-bold text-on-surface font-display">
                          {mod.title}
                        </h4>
                      </div>
                    </div>
                    <span
                      className={`material-symbols-outlined text-on-surface-variant transition-transform duration-200 shrink-0 mt-1 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      expand_more
                    </span>
                  </button>

                  {isOpen && (
                    <div className="flex flex-col gap-3 pt-3 border-t border-surface-container text-sm text-on-surface-variant leading-relaxed">
                      <p>{mod.body}</p>
                      <div className="bg-surface-container-low rounded-xl p-3.5 flex items-start gap-2.5 border border-surface-container">
                        <span className="material-symbols-outlined text-secondary text-[20px] shrink-0">
                          lightbulb
                        </span>
                        <span className="text-xs sm:text-sm text-on-surface font-medium">
                          {mod.application}
                        </span>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => onToggleModuleCompleted(mod.id)}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                            isDone
                              ? 'bg-secondary/10 text-secondary'
                              : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {isDone ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                          <span>{isDone ? 'Módulo Comprendido' : 'Marcar como Comprendido'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Lifestyle Frequency Selector + Macrocycle Physiology (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <section className="flex flex-col gap-4 bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-surface-container">
            <div>
              <span className="text-xs text-secondary font-bold">
                Autonomía en la Planificación
              </span>
              <h3 className="text-lg font-bold text-on-surface font-display mt-0.5">
                Selector de Estilo de Vida
              </h3>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                Configura tu frecuencia semanal basándote en tu disponibilidad real de recuperación.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {([3, 4, 5] as const).map((days) => {
                const isSelected = weeklyFrequency === days;
                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => onSelectFrequency(days)}
                    className={`min-h-[76px] flex flex-col items-center justify-center p-3 rounded-xl bg-surface-container-low transition-all border-2 ${
                      isSelected
                        ? 'border-secondary shadow-xs'
                        : 'border-transparent hover:border-surface-container-highest'
                    }`}
                  >
                    <span
                      className={`text-2xl font-bold tabular-nums font-display ${
                        isSelected ? 'text-secondary' : 'text-on-surface'
                      }`}
                    >
                      {days}
                    </span>
                    <span className="text-xs text-on-surface-variant font-medium whitespace-nowrap">
                      Días / Sem
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col gap-1.5 border border-surface-container">
              <div className="flex items-center gap-2 text-secondary">
                <span className="material-symbols-outlined text-[18px]">info</span>
                <h4 className="text-sm font-bold text-on-surface font-display">
                  {freqInfo.title}
                </h4>
              </div>
              <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                {freqInfo.desc}
              </p>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h3 className="text-lg font-bold text-on-surface font-display">
              Las 3 Etapas de tu Plan de 10 Semanas
            </h3>
            <div className="flex flex-col gap-3">
              {MACROCYCLE_PHASES.map((phase) => (
                <article
                  key={phase.id}
                  className={`bg-surface-container-lowest rounded-2xl p-5 flex flex-col gap-2 shadow-xs border ${
                    phase.isCurrent ? 'border-secondary/40' : 'border-surface-container'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
                      {phase.badge}
                    </span>
                    <span className="text-xs text-on-surface-variant font-medium tabular-nums">
                      {phase.weeks}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-on-surface font-display">
                    {phase.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                    {phase.description}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
