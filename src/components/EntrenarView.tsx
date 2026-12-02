import { useEffect, useState } from 'react';
import type { FocusMode, SessionExercise } from '../types';
import {
  playSetComplete,
  playTap,
  playTempoTick,
  playTimerDone,
} from '../utils/soundEffects';

interface EntrenarViewProps {
  exercises: SessionExercise[];
  activeFocus: FocusMode;
  onLogSet: (exerciseId: string, reps: number, rir: number) => void;
  onAdjustLeverage: (exerciseId: string) => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function EntrenarView({
  exercises,
  activeFocus,
  onLogSet,
  onAdjustLeverage,
  onNotify,
}: EntrenarViewProps) {
  const [selectedIndex, setSelectedIndex] = useState(1); // Default to Flexión Pseudo-Planche (Ejercicio 2 de 5)
  const exercise = exercises[selectedIndex] ?? exercises[0];

  const [repsInput, setRepsInput] = useState(exercise.targetReps);
  const [rirInput, setRirInput] = useState(1);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [dismissedFatigueIds, setDismissedFatigueIds] = useState<Record<string, boolean>>({});
  const [adjustedIds, setAdjustedIds] = useState<Record<string, boolean>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Rest timer state
  const [restSeconds, setRestSeconds] = useState(105);
  const [restRunning, setRestRunning] = useState(false);

  // Interactive Tempo Metronome state
  const [tempoRunning, setTempoRunning] = useState(false);
  const [tempoStep, setTempoStep] = useState<{ phase: 0 | 1 | 2; remaining: number }>({
    phase: 0,
    remaining: exercise.tempoPhases[0],
  });

  useEffect(() => {
    setRepsInput(exercise.targetReps);
    setTempoRunning(false);
    setTempoStep({ phase: 0, remaining: exercise.tempoPhases[0] });
  }, [exercise.id, exercise.targetReps, exercise.tempoPhases]);

  useEffect(() => {
    if (!restRunning) return;
    const timer = window.setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          setRestRunning(false);
          playTimerDone();
          onNotify('Descanso completado. Listo para la siguiente serie.', 'info');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [restRunning, onNotify]);

  useEffect(() => {
    if (!tempoRunning) return;
    const timer = window.setInterval(() => {
      setTempoStep((prev) => {
        if (prev.remaining > 1) {
          playTempoTick(prev.phase);
          return { ...prev, remaining: prev.remaining - 1 };
        }
        const nextPhase = ((prev.phase + 1) % 3) as 0 | 1 | 2;
        playTempoTick(nextPhase);
        return {
          phase: nextPhase,
          remaining: exercise.tempoPhases[nextPhase],
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [tempoRunning, exercise.tempoPhases]);

  const completedSets = exercise.sets.filter((s) => s.status === 'done').length;
  const activeSet = exercise.sets.find((s) => s.status === 'active');

  const blockLabel =
    activeFocus === 'fuerza'
      ? 'Bloque 2: Fuerza Máxima (Descanso Largo)'
      : activeFocus === 'habilidad'
        ? 'Bloque 2: Técnica Limpia (Sin Agotarse)'
        : 'Bloque 2: Construcción Muscular';

  const tempoPhaseNames = [
    `Bajada lenta (${exercise.tempoPhases[0]}s)`,
    `Pausa firme (${exercise.tempoPhases[1]}s)`,
    `Subida fuerte (${exercise.tempoPhases[2]}s)`,
  ];

  const handleLogActiveSet = () => {
    playSetComplete();
    onLogSet(exercise.id, repsInput, rirInput);
    const defaultRest = activeFocus === 'fuerza' ? 180 : activeFocus === 'habilidad' ? 90 : 105;
    setRestSeconds(defaultRest);
    setRestRunning(true);
    onNotify(
      `Serie registrada (${repsInput} reps · guardaste ${rirInput}). Descanso iniciado.`
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Status Banner / DUP Block Indicator + Exercise Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-lowest px-5 py-3.5 rounded-2xl border border-outline-variant/25 shadow-xs">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined material-symbols-filled text-secondary text-[20px]">
            bolt
          </span>
          <span className="text-sm font-bold text-on-surface font-display">{blockLabel}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
            Guarda energía al terminar
          </span>
          <div className="flex items-center gap-1 ml-1">
            {exercises.map((ex, idx) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  playTap();
                  setSelectedIndex(idx);
                }}
                aria-label={`Ir al ejercicio ${idx + 1}: ${ex.name}`}
                className={`w-8 h-8 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                  idx === selectedIndex
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Exercise Header Card */}
      <section className="flex flex-col bg-surface-container-lowest p-6 rounded-2xl gap-4 border border-outline-variant/25 shadow-xs">
        <div className="flex justify-between items-start gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary">
              Ejercicio {exercise.order} de {exercises.length} ·{' '}
              {adjustedIds[exercise.id] ? exercise.fallbackLevelLabel : exercise.levelLabel}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-on-surface font-display">
              {adjustedIds[exercise.id] ? exercise.fallbackName : exercise.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setInfoModalOpen(true)}
            aria-label="Ver técnica y biomecánica del ejercicio"
            className="w-11 h-11 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">info</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
          <span className="px-3 py-1 rounded-full bg-surface-container-low font-medium">
            {exercise.leverage}
          </span>
          <span className="px-3 py-1 rounded-full bg-surface-container-low font-medium tabular-nums">
            Ritmo: {exercise.tempo}
          </span>
          <span className="px-3 py-1 rounded-full bg-secondary/10 text-secondary font-bold tabular-nums">
            Meta: {exercise.targetReps} Reps
          </span>
        </div>

        {/* Visual Execution Demonstration */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1 items-stretch">
          <div className="md:col-span-7 relative rounded-2xl overflow-hidden bg-surface-container-low border border-outline-variant/25 aspect-video md:aspect-auto md:min-h-[220px]">
            {brokenImages[exercise.id] ? (
              <div className="w-full h-full min-h-[200px] flex flex-col items-center justify-center gap-2 p-6 text-center bg-surface-container-low text-on-surface-variant">
                <span className="material-symbols-outlined text-[36px] text-secondary">
                  accessibility_new
                </span>
                <span className="text-sm font-bold text-on-surface">{exercise.name}</span>
                <span className="text-xs">Demostración visual de {exercise.pattern}</span>
              </div>
            ) : (
              <img
                src={exercise.demoImageUrl}
                alt={`Demostración técnica de ${exercise.name}`}
                referrerPolicy="no-referrer"
                onError={() => setBrokenImages((prev) => ({ ...prev, [exercise.id]: true }))}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 flex items-end justify-between gap-2">
              <div className="flex flex-col">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  Demostración de Ejecución
                </span>
                <span className="text-sm font-bold text-white">
                  {exercise.pattern} · Tempo {exercise.tempo}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-xs text-white text-xs font-bold tabular-nums whitespace-nowrap">
                {exercise.targetReps} reps
              </span>
            </div>
          </div>

          <div className="md:col-span-5 bg-surface-container-low rounded-2xl p-4 border border-outline-variant/20 flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-secondary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">play_lesson</span>
                  Cómo Ejecutarlo
                </span>
                <span className="text-[11px] font-semibold text-on-surface-variant">
                  3 pasos clave
                </span>
              </div>
              <ol className="flex flex-col gap-2">
                {exercise.executionSteps.map((step, stepIdx) => (
                  <li
                    key={stepIdx}
                    className="text-xs text-on-surface font-medium bg-surface-container-lowest px-3 py-2 rounded-xl border border-outline-variant/20 leading-snug"
                  >
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <button
              type="button"
              onClick={() => {
                playTap();
                setInfoModalOpen(true);
              }}
              className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/30 text-xs font-bold text-secondary flex items-center justify-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">visibility</span>
              Ver Ficha Técnica Completa
            </button>
          </div>
        </div>
      </section>

      {/* Strict Tempo & Rest Visualizer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Tempo Guide */}
        <section className="flex flex-col bg-surface-container-lowest p-5 rounded-2xl gap-4 border border-outline-variant/25 shadow-xs">
          <div className="flex justify-between items-center gap-2">
            <span className="text-sm font-semibold text-on-surface-variant flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">timer</span>
              Ritmo Controlado (Tempo)
            </span>
            <span className="text-xs font-bold text-secondary tabular-nums">
              {tempoRunning
                ? `${tempoPhaseNames[tempoStep.phase]} · ${tempoStep.remaining}s`
                : tempoPhaseNames[0]}
            </span>
          </div>

          <div className="flex gap-2 w-full h-3 bg-surface-container-low rounded-full overflow-hidden p-0.5">
            {[0, 1, 2].map((phaseIdx) => {
              const isCurrent = tempoStep.phase === phaseIdx;
              return (
                <div
                  key={phaseIdx}
                  className={`h-full w-1/3 rounded-full transition-all duration-200 ${
                    isCurrent
                      ? 'bg-secondary'
                      : phaseIdx < tempoStep.phase
                        ? 'bg-secondary/60'
                        : 'bg-surface-container-high'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-4 text-xs text-on-surface-variant font-medium tabular-nums">
              <span>{exercise.tempoPhases[0]}s Bajar</span>
              <span>{exercise.tempoPhases[1]}s Pausa</span>
              <span>{exercise.tempoPhases[2]}s Subir</span>
            </div>
            <button
              type="button"
              onClick={() => {
                playTap();
                setTempoRunning((v) => !v);
              }}
              className="min-h-[36px] px-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface transition-colors whitespace-nowrap shrink-0"
            >
              {tempoRunning ? 'Pausar Guía' : 'Iniciar Guía'}
            </button>
          </div>
        </section>

        {/* Rest Timer */}
        <section className="flex flex-col bg-surface-container-lowest p-5 rounded-2xl justify-between gap-4 border border-outline-variant/25 shadow-xs">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-on-surface-variant flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">hourglass_top</span>
              Descanso Inter-serie
            </span>
            <span className="text-2xl font-bold text-on-surface tabular-nums font-mono">
              {formatClock(restSeconds)}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRestSeconds((s) => Math.max(0, s - 15))}
              className="flex-1 min-h-[40px] py-2 bg-surface-container-low text-on-surface text-xs font-bold rounded-xl hover:bg-surface-container-high transition-colors tabular-nums"
            >
              -15s
            </button>
            <button
              type="button"
              onClick={() => setRestSeconds((s) => s + 15)}
              className="flex-1 min-h-[40px] py-2 bg-surface-container-low text-on-surface text-xs font-bold rounded-xl hover:bg-surface-container-high transition-colors tabular-nums"
            >
              +15s
            </button>
            <button
              type="button"
              onClick={() => setRestRunning((r) => !r)}
              className="min-h-[40px] px-4 py-2 bg-primary text-on-primary text-xs font-bold rounded-xl hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              {restRunning ? 'Pausar' : 'Iniciar'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRestRunning(false);
                setRestSeconds(0);
              }}
              className="min-h-[40px] px-4 py-2 bg-secondary/10 text-secondary text-xs font-bold rounded-xl hover:bg-secondary/20 transition-colors whitespace-nowrap"
            >
              Saltar
            </button>
          </div>
        </section>
      </div>

      {/* Set Logging Table + Autonomous Regulation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 flex flex-col bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/25 shadow-xs">
          <div className="px-5 py-4 bg-surface-container-low flex justify-between items-center border-b border-outline-variant/20">
            <h3 className="text-lg font-bold text-on-surface font-display">Registro de Series</h3>
            <span className="text-xs text-on-surface-variant font-medium tabular-nums">
              {completedSets} de {exercise.sets.length} Series completadas
            </span>
          </div>

          <div className="flex flex-col divide-y divide-outline-variant/20">
            {exercise.sets.map((set) => {
              if (set.status === 'done') {
                return (
                  <div
                    key={set.setNumber}
                    className="p-4 flex items-center justify-between bg-surface-container-low/40"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-8 h-8 rounded-full bg-secondary/10 text-secondary flex items-center justify-center font-bold text-sm tabular-nums">
                        {set.setNumber}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-on-surface tabular-nums">
                          {set.reps} Repeticiones
                        </span>
                        <span className="text-xs text-on-surface-variant">{set.note}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded bg-surface-container-low text-on-surface text-xs font-bold">
                        OK
                      </span>
                      <span className="material-symbols-outlined text-secondary text-[20px]">
                        check_circle
                      </span>
                    </div>
                  </div>
                );
              }

              if (set.status === 'active') {
                return (
                  <div key={set.setNumber} className="p-5 flex flex-col gap-4 bg-surface-container-lowest">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-sm tabular-nums">
                          {set.setNumber}
                        </div>
                        <span className="text-lg font-bold text-on-surface font-display">
                          Serie Actual
                        </span>
                      </div>
                      <span className="text-xs text-secondary font-bold">En ejecución</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs text-on-surface-variant font-semibold">
                          Repeticiones
                        </span>
                        <div className="flex items-center bg-surface-container-low rounded-xl px-3 py-2 justify-between border border-outline-variant/20">
                          <button
                            type="button"
                            aria-label="Restar repetición"
                            onClick={() => setRepsInput((r) => Math.max(1, r - 1))}
                            className="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center text-on-surface hover:text-secondary font-bold shadow-xs"
                          >
                            -
                          </button>
                          <span className="text-2xl font-bold text-on-surface tabular-nums font-display">
                            {repsInput}
                          </span>
                          <button
                            type="button"
                            aria-label="Sumar repetición"
                            onClick={() => setRepsInput((r) => r + 1)}
                            className="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center text-on-surface hover:text-secondary font-bold shadow-xs"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs text-on-surface-variant font-semibold">
                          Reps de Reserva (cuántas más podrías hacer)
                        </span>
                        <div className="grid grid-cols-3 gap-1.5 bg-surface-container-low rounded-xl p-1.5 border border-outline-variant/20 h-[58px]">
                          {[1, 2, 3].map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setRirInput(val)}
                              className={`rounded-lg text-sm font-bold transition-all tabular-nums ${
                                rirInput === val
                                  ? 'bg-surface-container-lowest text-secondary shadow-xs'
                                  : 'text-on-surface-variant hover:text-on-surface'
                              }`}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleLogActiveSet}
                      className="w-full min-h-[48px] py-3 bg-secondary text-on-secondary rounded-xl font-bold text-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-2 shadow-sm"
                    >
                      <span className="material-symbols-outlined text-[18px]">done</span>
                      Registrar Serie & Descansar
                    </button>
                  </div>
                );
              }

              return (
                <div key={set.setNumber} className="p-4 flex items-center gap-3.5 opacity-55">
                  <div className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center font-bold text-sm tabular-nums">
                    {set.setNumber}
                  </div>
                  <span className="text-sm text-on-surface-variant font-medium tabular-nums">
                    {set.note}
                  </span>
                </div>
              );
            })}

            {!activeSet && (
              <div className="p-5 bg-secondary/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-secondary font-bold text-sm">
                  <span className="material-symbols-outlined text-[20px]">check_circle</span>
                  <span>Todas las series de este ejercicio completadas.</span>
                </div>
                {selectedIndex < exercises.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((i) => i + 1)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold"
                  >
                    Siguiente Ejercicio
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Smart Fatigue Alert / Autonomous Regulation Helper */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {exercise.fatigueAlert && !dismissedFatigueIds[exercise.id] && (
            <section className="bg-surface-container-lowest p-6 rounded-2xl border border-secondary/30 flex flex-col gap-4 shadow-xs">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">health_and_safety</span>
                </div>
                <div className="flex flex-col gap-1.5 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-bold text-on-surface font-display">
                      Consejo para Cuidar tus Articulaciones
                    </h4>
                    <span className="text-xs text-secondary px-2 py-0.5 rounded bg-secondary/10 font-bold">
                      Cuidado Articular
                    </span>
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    Notamos un bajón de energía en la Serie 2. Para cuidar tus codos y hombros sin
                    perder fuerza, te sugerimos cambiar a{' '}
                    <strong>{exercise.fallbackName}</strong> en la siguiente serie. Tú decides.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDismissedFatigueIds((prev) => ({ ...prev, [exercise.id]: true }));
                    onNotify('Se mantiene la progresión actual sin cambios');
                  }}
                  className="min-h-[42px] px-4 py-2 bg-surface-container-low text-on-surface-variant text-xs font-bold rounded-xl hover:text-on-surface transition-colors"
                >
                  Mantener {exercise.levelLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdjustedIds((prev) => ({ ...prev, [exercise.id]: true }));
                    setDismissedFatigueIds((prev) => ({ ...prev, [exercise.id]: true }));
                    onAdjustLeverage(exercise.id);
                    onNotify(`Ejercicio ajustado a ${exercise.fallbackName}`);
                  }}
                  className="min-h-[42px] px-4 py-2 bg-secondary text-on-secondary text-xs font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center gap-1.5 shadow-xs"
                >
                  <span className="material-symbols-outlined text-[16px]">tune</span>
                  Cambiar a {exercise.fallbackLevelLabel}
                </button>
              </div>
            </section>
          )}

          {/* Biomechanical Cue Card */}
          <section className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/25 shadow-xs flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary">
              Clave de Postura · {exercise.pattern}
            </span>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {exercise.biomechanicalCue}
            </p>
          </section>
        </div>
      </div>

      {/* Info Modal */}
      {infoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exercise-info-title"
          className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-5"
        >
          <div className="bg-surface-container-lowest rounded-2xl p-6 w-full max-w-md flex flex-col gap-4 border border-outline-variant/40 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="exercise-info-title" className="text-lg font-bold text-on-surface font-display">
                {exercise.name}
              </h3>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setInfoModalOpen(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="relative rounded-xl overflow-hidden bg-surface-container-low border border-outline-variant/25 aspect-video">
              {brokenImages[exercise.id] ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-4 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[30px] text-secondary">
                    accessibility_new
                  </span>
                  <span className="text-xs font-semibold">{exercise.name}</span>
                </div>
              ) : (
                <img
                  src={exercise.demoImageUrl}
                  alt={`Demostración visual de ${exercise.name}`}
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenImages((prev) => ({ ...prev, [exercise.id]: true }))}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3.5 py-2.5">
                <span className="text-xs font-bold text-white">
                  {exercise.pattern} · Ritmo {exercise.tempo}
                </span>
              </div>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {exercise.biomechanicalCue}
            </p>
            <div className="bg-surface-container-low p-3.5 rounded-xl text-xs text-on-surface flex justify-between gap-2">
              <span className="font-semibold">Opción más suave (si estás cansado)</span>
              <span className="font-bold text-secondary text-right">{exercise.fallbackName}</span>
            </div>
            <button
              type="button"
              onClick={() => setInfoModalOpen(false)}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-primary text-on-primary text-sm font-bold"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
