import { useState } from 'react';
import type { MasteryMilestone, MasteryNote } from '../types';

interface LogrosViewProps {
  raiScore: number;
  unlockedPatternsCount: number;
  milestones: MasteryMilestone[];
  masteryNotes: MasteryNote[];
  rankingPoints: number;
  onAddMasteryNote: (text: string, pattern: string) => void;
}

export function LogrosView({
  raiScore,
  unlockedPatternsCount,
  milestones,
  masteryNotes,
  rankingPoints,
  onAddMasteryNote,
}: LogrosViewProps) {
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [notePattern, setNotePattern] = useState('Tirón Vertical');

  return (
    <div className="flex flex-col gap-6">
      {/* 1. RAI & Internalization Phase Header Card */}
      <section className="flex flex-col bg-surface-container-lowest rounded-2xl p-6 sm:p-7 shadow-xs border border-outline-variant/25">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-secondary/10 text-secondary material-symbols-outlined material-symbols-filled text-[20px]">
              psychology
            </span>
            <span className="text-xs text-on-surface-variant uppercase tracking-wider font-bold">
              Tu Motivación Real
            </span>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-secondary/10 text-secondary font-bold">
            Hábito Propio
          </span>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-on-surface font-display">
              Nivel de Motivación Propia
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              Entrenas por gusto y bienestar personal · +{rankingPoints} pts acumulados.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-3xl font-extrabold text-secondary tabular-nums font-display">
              +{raiScore.toFixed(1)}
            </span>
            <span className="block text-xs text-on-surface-variant font-medium">
              Índice de Autonomía
            </span>
          </div>
        </div>

        {/* Internalization Progress Bar */}
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-4 gap-1 text-[11px] sm:text-xs">
            <span className="text-on-surface-variant truncate">Por obligación</span>
            <span className="text-on-surface-variant truncate text-center">Por presión</span>
            <span className="text-on-surface-variant truncate text-center">Por metas</span>
            <span className="text-secondary font-bold text-right">¡Por gusto!</span>
          </div>
          <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden flex">
            <div className="h-full bg-outline-variant w-[5%]" />
            <div className="h-full bg-outline-variant/70 w-[10%]" />
            <div className="h-full bg-secondary/50 w-[25%]" />
            <div className="h-full bg-secondary flex-grow" />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 2. Biomechanical Mastery Milestones (7 cols) */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-on-surface font-display">
                Habilidades Dominadas
              </h2>
              <p className="text-sm text-on-surface-variant">
                Logros conseguidos cuidando siempre la buena postura.
              </p>
            </div>
            <span className="text-xs sm:text-sm text-secondary font-bold tabular-nums whitespace-nowrap shrink-0">
              {unlockedPatternsCount} / 8 Patrones
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {milestones.map((ms) => {
              const isConsolidated = ms.status === 'consolidated';
              const iconBg =
                ms.tone === 'emerald'
                  ? 'bg-secondary/10 text-secondary'
                  : ms.tone === 'cyan'
                    ? 'bg-on-tertiary-container/10 text-on-tertiary-container'
                    : 'bg-surface-container-high text-on-surface-variant';

              return (
                <article
                  key={ms.id}
                  className={`rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 border ${
                    isConsolidated
                      ? 'bg-surface-container-lowest border-outline-variant/25 shadow-xs'
                      : 'bg-surface-container-low border-outline-variant/30'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
                    >
                      <span
                        className={`material-symbols-outlined text-[24px] ${
                          isConsolidated ? 'material-symbols-filled' : ''
                        }`}
                      >
                        {ms.icon}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-lg font-bold text-on-surface font-display">
                          {ms.title}
                        </h3>
                        <span className="text-xs font-semibold text-on-surface-variant">
                          · {ms.patternTag}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                        {ms.summary}
                      </p>
                      {isConsolidated ? (
                        <span className="text-[11px] text-secondary mt-1 block font-semibold">
                          {ms.detail}
                        </span>
                      ) : (
                        <div className="w-36 h-1.5 bg-surface-container-highest rounded-full mt-2 overflow-hidden">
                          <div
                            className="h-full bg-secondary rounded-full"
                            style={{ width: `${ms.progressPct ?? 50}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {isConsolidated ? (
                    <div className="w-9 h-9 rounded-full bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                      <span className="material-symbols-outlined text-[20px]">verified</span>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-on-surface-variant tabular-nums shrink-0">
                      {ms.progressPct ?? 50}%
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Right Column (5 cols): Connective Health, Consistency, Self-Reflection */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* 3. Connective Health & Tissue Adaptation */}
          <section className="flex flex-col bg-surface-container-lowest rounded-2xl p-6 gap-4 shadow-xs border border-outline-variant/25">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-on-surface font-display">
                  Cuidado de Tendones y Articulaciones
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Progreso gradual sin sobrecargar codos ni hombros.
                </p>
              </div>
              <span className="material-symbols-outlined text-secondary text-[24px]">
                shield
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface-container-low p-4 rounded-xl flex flex-col justify-between border border-outline-variant/20">
                <span className="text-xs text-on-surface-variant font-medium">
                  Tiempo Sosteniendo Posturas
                </span>
                <div className="mt-2">
                  <span className="text-2xl font-bold text-on-surface tabular-nums font-display">
                    42.5 <span className="text-xs text-secondary font-normal">min</span>
                  </span>
                  <span className="block text-[11px] text-on-surface-variant mt-0.5">
                    Últimos 30 días
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-low p-4 rounded-xl flex flex-col justify-between border border-outline-variant/20">
                <span className="text-xs text-on-surface-variant font-medium">
                  Estado de Articulaciones
                </span>
                <div className="mt-2">
                  <span className="text-2xl font-bold text-secondary block font-display">
                    Óptimo
                  </span>
                  <span className="block text-[11px] text-on-surface-variant mt-0.5">
                    Sin molestias ni sobrecarga
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Volitional Consistency & Self-Regulation */}
          <section className="flex flex-col bg-surface-container-lowest rounded-2xl p-6 gap-4 shadow-xs border border-outline-variant/25">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-on-surface font-display">
                  Constancia Saludable
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Semanas entrenando con alegría y sin presiones externas.
                </p>
              </div>
              <span className="material-symbols-outlined text-on-tertiary-container text-[24px]">
                balance
              </span>
            </div>

            <div className="flex items-center justify-between bg-surface-container-low p-4 rounded-xl border border-outline-variant/20 gap-3">
              <div>
                <span className="text-base font-bold text-on-surface font-display block">
                  14 Semanas Limpias
                </span>
                <span className="text-xs text-on-surface-variant">
                  Escuchando tu energía y ajustando el ritmo cuando hace falta.
                </span>
              </div>
              <div className="w-12 h-12 rounded-full bg-on-tertiary-container/10 flex items-center justify-center text-on-tertiary-container shrink-0">
                <span className="material-symbols-outlined material-symbols-filled text-[26px]">
                  verified_user
                </span>
              </div>
            </div>
          </section>

          {/* 5. Self-Reflection & Competence Celebration */}
          <section className="flex flex-col bg-surface-container-lowest rounded-2xl p-6 gap-4 border border-secondary/30 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined material-symbols-filled text-secondary text-[22px]">
                celebration
              </span>
              <h2 className="text-lg font-bold text-on-surface font-display">Aprendizaje Propio</h2>
            </div>

            <p className="text-sm text-on-surface-variant leading-relaxed">
              “El verdadero avance no se mide solo en medallas, sino en sentir tu cuerpo más ágil,
              seguro y capaz en cada movimiento.”
            </p>

            {masteryNotes.length > 0 && (
              <div className="flex flex-col gap-2 pt-1">
                {masteryNotes.slice(0, 3).map((note) => (
                  <div
                    key={note.id}
                    className="bg-surface-container-low rounded-xl p-3 text-xs border border-outline-variant/20"
                  >
                    <div className="flex justify-between font-bold text-secondary mb-1">
                      <span>{note.pattern}</span>
                      <span className="text-on-surface-variant font-normal">{note.date}</span>
                    </div>
                    <p className="text-on-surface leading-relaxed">{note.text}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-secondary font-bold">
                Reflexión Activa completada
              </span>
              <button
                type="button"
                onClick={() => setNoteModalOpen(true)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:opacity-90 transition-opacity shadow-xs whitespace-nowrap"
              >
                Registrar Nota de Dominio
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Mastery Note Modal */}
      {noteModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-modal-title"
          className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-5"
        >
          <div className="bg-surface-container-lowest rounded-2xl p-6 w-full max-w-md flex flex-col gap-4 border border-outline-variant/40 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="note-modal-title" className="text-lg font-bold text-on-surface font-display">
                Registrar Nota de Dominio
              </h3>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setNoteModalOpen(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noteText.trim()) return;
                onAddMasteryNote(noteText.trim(), notePattern);
                setNoteText('');
                setNoteModalOpen(false);
              }}
              className="flex flex-col gap-3"
            >
              <label className="flex flex-col gap-1 text-xs font-semibold text-on-surface-variant">
                Patrón Biomecánico
                <select
                  value={notePattern}
                  onChange={(e) => setNotePattern(e.target.value)}
                  className="min-h-[42px] rounded-xl bg-surface-container-low border border-outline-variant/40 px-3 text-sm text-on-surface"
                >
                  <option value="Tirón Vertical">Tirón Vertical</option>
                  <option value="Empuje Horizontal">Empuje Horizontal</option>
                  <option value="Sentadilla Unilateral">Sentadilla Unilateral</option>
                  <option value="Fondo en Paralelas">Fondo en Paralelas</option>
                  <option value="Core / Palanca">Core / Palanca</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-on-surface-variant">
                Sensación de competencia o ajuste técnico
                <textarea
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Ej. Mantengo depresión escapular limpia durante las 6 reps sin balanceo..."
                  className="rounded-xl bg-surface-container-low border border-outline-variant/40 p-3 text-sm text-on-surface focus:outline-2 focus:outline-secondary"
                />
              </label>

              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-primary text-on-primary text-sm font-bold"
              >
                Guardar Reflexión
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
