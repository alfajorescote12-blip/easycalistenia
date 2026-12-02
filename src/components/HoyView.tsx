import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { SAMPLE_MEAL_IMAGE_PATH } from '../data/programData';
import type { FocusMode, MealAnalysisResult } from '../types';

interface HoyViewProps {
  readinessPct: number;
  hrvMs: number;
  deepSleepMinutes: number;
  steps: number;
  stepsGoal: number;
  activeFocus: FocusMode;
  proteinGrams: number;
  proteinGoal: number;
  rankingPoints: number;
  meals: MealAnalysisResult[];
  onAddSteps: (delta: number) => void;
  onUpdateBiometrics: (hrv: number, deepSleepMin: number) => void;
  onApplyFocus: (focus: FocusMode) => void;
  onAddMeal: (meal: MealAnalysisResult) => void;
  onStartWorkout: () => void;
  onOpenNutricion: () => void;
  onOpenInicio: () => void;
  onOpenLogros: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const HRV_SPARKLINE = [40, 55, 50, 75, 85, 100];

export function HoyView({
  readinessPct,
  hrvMs,
  deepSleepMinutes,
  steps,
  stepsGoal,
  activeFocus,
  proteinGrams,
  proteinGoal,
  rankingPoints,
  meals,
  onAddSteps,
  onUpdateBiometrics,
  onApplyFocus,
  onAddMeal,
  onStartWorkout,
  onOpenNutricion,
  onOpenInicio,
  onOpenLogros,
  onNotify,
}: HoyViewProps) {
  const [restructureModal, setRestructureModal] = useState<'fuerza' | 'habilidad' | null>(null);
  const [biometricModalOpen, setBiometricModalOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [draftHrv, setDraftHrv] = useState(hrvMs);
  const [draftSleep, setDraftSleep] = useState(deepSleepMinutes);

  const [nutritionModalOpen, setNutritionModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [pendingResult, setPendingResult] = useState<MealAnalysisResult | null>(null);
  const [mealContext, setMealContext] = useState('Después de entrenar');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const deepHours = Math.floor(deepSleepMinutes / 60);
  const deepMins = deepSleepMinutes % 60;
  const sleepPct = Math.min(100, Math.round((deepSleepMinutes / 176) * 100));
  const stepsPct = Math.min(100, Math.round((steps / stepsGoal) * 100));
  const remainingSteps = Math.max(0, stepsGoal - steps);
  const proteinPct = Math.min(100, Math.round((proteinGrams / proteinGoal) * 100));

  const sessionMeta =
    activeFocus === 'fuerza'
      ? {
          tag: 'Fuerza Máxima (Cargas Altas)',
          title: 'Fuerza y Control Muscular',
          duration: '70 min',
          rpe: '9/10',
          anatomy: [
            { label: 'Empuje', name: 'Pseudo-Planche' },
            { label: 'Tirón', name: 'Dominada Firme' },
            { label: 'Piernas', name: 'Shrimp Squat' },
            { label: 'Abdomen', name: 'Dragon Flag' },
          ],
        }
      : activeFocus === 'habilidad'
        ? {
            tag: 'Técnica Pura · Sin Agotarse',
            title: 'Técnica Limpia y Agilidad',
            duration: '50 min',
            rpe: '6.5/10',
            anatomy: [
              { label: 'Empuje', name: 'Flexión Lenta' },
              { label: 'Tirón', name: 'Escápulas Barra' },
              { label: 'Piernas', name: 'Sentadilla 3-1-2' },
              { label: 'Abdomen', name: 'L-Sit Sostén' },
            ],
          }
        : {
            tag: 'Plan Variado · Fuerza y Músculo',
            title: 'Fuerza y Control Muscular',
            duration: '65 min',
            rpe: '8.5/10',
            anatomy: [
              { label: 'Empuje', name: 'Pseudo-Planche' },
              { label: 'Tirón', name: 'Dominadas' },
              { label: 'Piernas', name: 'Sentadilla' },
              { label: 'Abdomen', name: 'Abdomen Firme' },
            ],
          };

  const runGeminiAnalysis = async (base64DataUrl: string, mimeType: string) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setPendingResult(null);
    setPreviewSrc(base64DataUrl);

    try {
      const response = await fetch('/api/nutrition/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64DataUrl,
          mimeType,
          mealContext,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'No se pudo analizar la comida.');
      }

      const result: MealAnalysisResult = {
        id: `meal-${Date.now()}`,
        dishName: payload.dishName,
        proteinGrams: Math.round(Number(payload.proteinGrams) || 0),
        carbsGrams: Math.round(Number(payload.carbsGrams) || 0),
        fatsGrams: Math.round(Number(payload.fatsGrams) || 0),
        calories: Math.round(Number(payload.calories) || 0),
        leucineThresholdMet: Boolean(payload.leucineThresholdMet),
        synthesisScore: Math.round(Number(payload.synthesisScore) || 80),
        rankingPoints: Math.round(Number(payload.rankingPoints) || 15),
        insight: payload.insight || 'Comida analizada correctamente.',
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        previewUrl: base64DataUrl,
      };
      setPendingResult(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al conectar con el análisis nutricional.';
      setAnalysisError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        void runGeminiAnalysis(reader.result, file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUseSampleMeal = async () => {
    setAnalysisError(null);
    setIsAnalyzing(true);
    try {
      const res = await fetch(SAMPLE_MEAL_IMAGE_PATH);
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          void runGeminiAnalysis(reader.result, blob.type || 'image/jpeg');
        }
      };
      reader.readAsDataURL(blob);
    } catch {
      setIsAnalyzing(false);
      setAnalysisError('No se pudo cargar la foto de muestra.');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Friendly Quick Welcome Bar */}
      <div className="bg-emerald-50/70 rounded-2xl px-4 py-3.5 border border-emerald-200/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-secondary text-[22px]">wb_sunny</span>
          <span className="text-sm font-semibold text-on-surface">
            ¡Hoy es un gran día para moverte con calma y cuidar tu alimentación!
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenInicio}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-on-surface hover:bg-surface-container-low transition-colors whitespace-nowrap"
          >
            Frase de Inicio
          </button>
          <button
            type="button"
            onClick={onOpenNutricion}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-secondary text-on-secondary text-xs font-bold hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            Subir Foto IA
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols on desktop): Readiness, Steps, Session */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Interactive Readiness Badge & Physiological Summary Card */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 sm:p-7 flex flex-col gap-4 shadow-sm border border-outline-variant/30 relative overflow-hidden">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  ¿Qué tan listo estás hoy?
                </span>
                <div className="flex items-baseline gap-2.5 mt-1">
                  <span className="text-4xl font-extrabold tracking-tight text-secondary tabular-nums font-display">
                    {readinessPct}%
                  </span>
                  <span className="text-sm font-bold text-secondary">
                    {readinessPct >= 80
                      ? '· Energía Óptima'
                      : readinessPct >= 65
                        ? '· Energía Moderada'
                        : '· Pide Descanso'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setGlossaryOpen((v) => !v)}
                  aria-expanded={glossaryOpen}
                  className="min-h-[40px] px-3 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 text-xs font-bold text-secondary flex items-center gap-1 transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]">help</span>
                  <span>¿Qué es esto?</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftHrv(hrvMs);
                    setDraftSleep(deepSleepMinutes);
                    setBiometricModalOpen(true);
                  }}
                  aria-label="Actualizar datos de descanso"
                  title="Ajustar mi descanso de hoy"
                  className="w-12 h-12 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center border border-outline-variant/30 transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined material-symbols-filled text-secondary text-[26px]">
                    bolt
                  </span>
                </button>
              </div>
            </div>

            <p className="text-sm text-on-surface-variant font-medium leading-relaxed">
              {readinessPct >= 80
                ? 'Tu cuerpo y músculos descansaron muy bien. Hoy puedes entrenar con buena intensidad y sentirte fuerte.'
                : 'Hoy tienes menos batería de lo habitual. Conviene hacer ejercicios más suaves y cuidar tu técnica sin agotarte.'}
            </p>

            {glossaryOpen && (
              <div className="bg-emerald-50/70 rounded-xl p-4 border border-emerald-200/80 flex flex-col gap-2 text-xs text-on-surface">
                <span className="font-bold text-secondary uppercase tracking-wider text-[11px]">
                  Explicación fácil de tus datos
                </span>
                <p className="leading-relaxed">
                  <strong>Recuperación del Corazón (HRV):</strong> mide las pequeñas pausas entre
                  latidos al descansar. Si el número sube, significa que tu cuerpo está relajado y
                  con batería llena.
                </p>
                <p className="leading-relaxed">
                  <strong>Sueño Profundo:</strong> es la parte del sueño en la que tus músculos se
                  reparan y crecen después de hacer deporte.
                </p>
              </div>
            )}

            {/* Mini Bio-metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="bg-surface-container-low rounded-xl p-3.5 flex flex-col border border-outline-variant/25">
                <div className="flex items-center justify-between text-on-surface-variant text-xs font-semibold mb-1">
                  <span>Recuperación del Corazón (HRV)</span>
                  <span className="material-symbols-outlined text-secondary text-[18px]">
                    monitoring
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-on-surface tabular-nums font-display">
                    {hrvMs} ms
                  </span>
                  <span className="text-xs font-bold text-secondary tabular-nums">
                    {hrvMs >= 74 ? `+${hrvMs - 74}ms` : `${hrvMs - 74}ms`} vs. tu normal
                  </span>
                </div>
                <span className="text-[11px] text-on-surface-variant mt-1 leading-snug">
                  Pulso relajado al despertar · más alto = mejor descanso
                </span>
                <div className="w-full h-7 mt-2 flex items-end gap-1" aria-hidden="true">
                  {HRV_SPARKLINE.map((height, idx) => (
                    <div
                      key={idx}
                      className="w-1/6 rounded-t bg-secondary transition-all duration-200"
                      style={{
                        height: `${height}%`,
                        opacity: 0.3 + idx * 0.14,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="bg-surface-container-low rounded-xl p-3.5 flex flex-col border border-outline-variant/25">
                <div className="flex items-center justify-between text-on-surface-variant text-xs font-semibold mb-1">
                  <span>Sueño Profundo</span>
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    bedtime
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-on-surface tabular-nums font-display">
                    {deepHours}h {String(deepMins).padStart(2, '0')}m
                  </span>
                  <span className="text-xs font-bold text-primary tabular-nums">
                    {Math.round((deepSleepMinutes / 480) * 100)}% del sueño
                  </span>
                </div>
                <span className="text-[11px] text-on-surface-variant mt-1 leading-snug">
                  Horas de descanso reparador para tus músculos
                </span>
                <div className="w-full bg-surface-container-highest rounded-full h-2 mt-3 overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-300"
                    style={{ width: `${sleepPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-on-surface-variant mt-1.5 tabular-nums">
                  <span>Sueño total: ~7h 50m</span>
                  <span>Meta profunda: 2h</span>
                </div>
              </div>
            </div>
          </section>

          {/* Daily Steps Visualizer */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 flex flex-col gap-3 shadow-sm border border-outline-variant/30">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  directions_walk
                </span>
                <span className="text-sm font-bold text-on-surface">Movimiento Diario (Pasos)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-secondary tabular-nums">
                  {steps.toLocaleString('es-ES')}{' '}
                  <span className="text-on-surface-variant font-normal">
                    / {stepsGoal.toLocaleString('es-ES')}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onAddSteps(500);
                    onNotify('+500 pasos sumados a tu actividad de hoy');
                  }}
                  className="min-h-[36px] px-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-xs font-semibold text-on-surface border border-outline-variant/30 transition-colors whitespace-nowrap shrink-0"
                >
                  +500
                </button>
              </div>
            </div>
            <div className="w-full bg-surface-container-low rounded-full h-3 overflow-hidden p-0.5 border border-outline-variant/20">
              <div
                className="bg-gradient-to-r from-secondary-container to-secondary h-full rounded-full transition-all duration-300"
                style={{ width: `${stepsPct}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-xs text-on-surface-variant tabular-nums">
              <span>
                {remainingSteps > 0
                  ? `Te faltan ${remainingSteps.toLocaleString('es-ES')} pasos para tu meta diaria`
                  : '¡Meta diaria de pasos completada!'}
              </span>
              <span className="text-secondary font-bold">
                {remainingSteps === 0 ? 'Meta alcanzada' : 'En buen ritmo'}
              </span>
            </div>
          </section>

          {/* Programmed Session Summary */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 sm:p-7 flex flex-col gap-5 shadow-sm border border-outline-variant/30">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
                  <span className="font-bold text-secondary">Día 1 · Plan Actual</span>
                  <span aria-hidden="true" className="text-outline">
                    ·
                  </span>
                  <span className="font-medium text-on-surface-variant">{sessionMeta.tag}</span>
                </div>
                <h2 className="text-2xl font-bold text-on-surface font-display">
                  {sessionMeta.title}
                </h2>
              </div>
              <div className="w-11 h-11 rounded-xl bg-surface-container-low flex items-center justify-center border border-outline-variant/25 shrink-0">
                <span className="material-symbols-outlined text-secondary text-[22px]">
                  fitness_center
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              {sessionMeta.anatomy.map((item) => (
                <div
                  key={item.label}
                  className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/20"
                >
                  <span className="text-[11px] uppercase tracking-wider text-on-surface-variant block font-bold">
                    {item.label}
                  </span>
                  <span className="text-sm text-on-surface font-bold mt-0.5 block truncate">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-outline-variant/25">
              <div className="flex items-center gap-5 text-sm text-on-surface-variant tabular-nums">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">schedule</span>
                  Duración est.: {sessionMeta.duration}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">
                    local_fire_department
                  </span>
                  Esfuerzo esperado: {sessionMeta.rpe}
                </span>
              </div>

              <button
                type="button"
                onClick={onStartWorkout}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-bold flex items-center gap-2 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                Iniciar Sesión
              </button>
            </div>
          </section>
        </div>

        {/* Right Column (5 cols on desktop): AI Nutrition Photo Analysis & SDT Autonomy */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* AI Photo Nutrition Analysis Card */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 sm:p-7 flex flex-col gap-4 border border-outline-variant/30 shadow-sm relative overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-secondary/10 flex items-center justify-center text-secondary border border-secondary/20 shrink-0">
                  <span className="material-symbols-outlined text-[22px]">photo_camera</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-on-surface font-display leading-snug">
                    Análisis Nutricional por Foto
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Calcula calorías, proteínas y energía al instante
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-secondary whitespace-nowrap shrink-0">
                IA Activa
              </span>
            </div>

            <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface font-semibold">
                  Proteína Diaria (Fuerza Muscular)
                </span>
                <span className="text-secondary font-bold tabular-nums">
                  {proteinGrams}g / {proteinGoal}g
                </span>
              </div>
              <div className="w-full bg-surface-container-highest rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-secondary h-full rounded-full transition-all duration-300"
                  style={{ width: `${proteinPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-on-surface-variant tabular-nums">
                <span>{proteinPct}% de tu meta del día</span>
                <span className="text-secondary font-bold">Músculos nutridos</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenNutricion}
              className="bg-secondary/10 hover:bg-secondary/15 p-3.5 rounded-xl border border-secondary/20 flex items-center justify-between text-secondary font-bold text-xs transition-colors text-left"
            >
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">military_tech</span>
                <span className="tabular-nums">{rankingPoints} pts en el Ranking de Entrenados</span>
              </span>
              <span className="text-secondary font-bold underline underline-offset-2">
                Ver Ranking
              </span>
            </button>

            {meals.length > 0 && (
              <div className="flex flex-col gap-2 pt-1">
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Registros de Hoy ({meals.length})
                </span>
                <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
                  {meals.map((meal) => (
                    <div
                      key={meal.id}
                      className="flex items-center justify-between gap-3 bg-surface-container-low px-3.5 py-2.5 rounded-xl border border-outline-variant/20 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-on-surface truncate">{meal.dishName}</p>
                        <p className="text-on-surface-variant tabular-nums">
                          {meal.timestamp} · {meal.calories} kcal · {meal.carbsGrams}g C ·{' '}
                          {meal.fatsGrams}g G
                        </p>
                      </div>
                      <span className="font-bold text-secondary tabular-nums whitespace-nowrap shrink-0">
                        +{meal.proteinGrams}g P
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setAnalysisError(null);
                  setPendingResult(null);
                  setNutritionModalOpen(true);
                }}
                className="min-h-[48px] py-3 px-4 rounded-xl bg-primary text-on-primary text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-sm"
              >
                <span className="material-symbols-outlined text-secondary-fixed-dim text-[20px]">
                  camera
                </span>
                <span>Foto Rápida</span>
              </button>
              <button
                type="button"
                onClick={onOpenNutricion}
                className="min-h-[48px] py-3 px-4 rounded-xl bg-secondary text-on-secondary text-sm font-bold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">restaurant</span>
                <span>Panel Nutrición IA</span>
              </button>
            </div>
          </section>

          {/* Volitional Restructuring & SDT Autonomy Card */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 sm:p-7 flex flex-col gap-4 border border-outline-variant/30 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-secondary/10 flex items-center justify-center text-secondary border border-secondary/20 shrink-0">
                <span className="material-symbols-outlined text-[22px]">tune</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-on-surface font-display">
                  Ajusta tu Sesión de Hoy
                </h3>
                <p className="text-sm text-on-surface-variant">
                  ¿Te sientes cansado hoy o con ganas de entrenar más fuerte?
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRestructureModal('fuerza')}
                className={`min-h-[76px] p-3.5 rounded-xl font-bold flex flex-col items-center justify-center gap-1.5 transition-all shadow-sm ${
                  activeFocus === 'fuerza'
                    ? 'bg-primary text-on-primary ring-2 ring-secondary'
                    : 'bg-primary text-on-primary hover:opacity-90'
                }`}
              >
                <span className="material-symbols-outlined text-[20px] text-secondary-fixed-dim">
                  bolt
                </span>
                <span className="text-sm whitespace-nowrap">Enfoque Fuerza</span>
              </button>

              <button
                type="button"
                onClick={() => setRestructureModal('habilidad')}
                className={`min-h-[76px] p-3.5 rounded-xl border-2 font-bold flex flex-col items-center justify-center gap-1.5 transition-all shadow-xs ${
                  activeFocus === 'habilidad'
                    ? 'bg-secondary text-on-secondary border-secondary'
                    : 'bg-surface-container-lowest border-secondary text-secondary hover:bg-secondary/5'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">psychology</span>
                <span className="text-sm whitespace-nowrap">Enfoque Técnica</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Modal: Reestructurar Sesión */}
      {restructureModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restructure-title"
          className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-5"
        >
          <div className="bg-surface-container-lowest rounded-2xl p-6 w-full max-w-md flex flex-col gap-4 border border-outline-variant/40 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <h3 id="restructure-title" className="text-xl font-bold text-on-surface font-display">
                {restructureModal === 'fuerza'
                  ? 'Confirmar Enfoque de Fuerza'
                  : 'Confirmar Enfoque de Técnica'}
              </h3>
              <button
                type="button"
                aria-label="Cerrar modal"
                onClick={() => setRestructureModal(null)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <p className="text-sm text-on-surface-variant leading-relaxed">
              {restructureModal === 'fuerza'
                ? 'Harás ejercicios más exigentes con descansos largos de 3 minutos entre series. Ideal para ganar fuerza sin apuros.'
                : 'Harás los movimientos con calma y excelente postura, guardando siempre 3 o 4 repeticiones de energía al final.'}
            </p>

            <div className="flex flex-col gap-2">
              <div className="bg-surface-container-low p-3.5 rounded-xl flex items-center justify-between border border-outline-variant/20 text-sm">
                <span className="text-on-surface font-medium">Cantidad de trabajo</span>
                <span className="text-secondary font-bold">
                  {restructureModal === 'fuerza' ? 'Menos series, más calidad' : 'Sin agotarse (guardar 3-4 reps)'}
                </span>
              </div>
              <div className="bg-surface-container-low p-3.5 rounded-xl flex items-center justify-between border border-outline-variant/20 text-sm">
                <span className="text-on-surface font-medium">Descanso sugerido</span>
                <span className="text-secondary font-bold">
                  {restructureModal === 'fuerza' ? '3 min por serie' : '90 seg por serie'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onApplyFocus(restructureModal);
                setRestructureModal(null);
                onNotify(
                  restructureModal === 'fuerza'
                    ? 'Sesión ajustada a Enfoque Fuerza'
                    : 'Sesión ajustada a Enfoque Técnica'
                );
              }}
              className="w-full min-h-[48px] py-3 rounded-xl bg-primary text-on-primary font-bold text-sm hover:opacity-90 transition-opacity shadow-md"
            >
              Aplicar Cambio a Hoy
            </button>
          </div>
        </div>
      )}

      {/* Modal: Check-in Biométrico */}
      {biometricModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="biometric-title"
          className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-5"
        >
          <div className="bg-surface-container-lowest rounded-2xl p-6 w-full max-w-md flex flex-col gap-4 border border-outline-variant/40 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="biometric-title" className="text-xl font-bold text-on-surface font-display">
                ¿Cómo Dormiste Hoy?
              </h3>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setBiometricModalOpen(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-semibold text-on-surface flex justify-between">
                  <span>Recuperación del Corazón (HRV)</span>
                  <span className="text-secondary font-bold tabular-nums">{draftHrv} ms</span>
                </span>
                <span className="text-xs text-on-surface-variant">
                  Dato de relajación del pulso al despertar (más alto = más descansado).
                </span>
                <input
                  type="range"
                  min={45}
                  max={105}
                  value={draftHrv}
                  onChange={(e) => setDraftHrv(Number(e.target.value))}
                  className="accent-secondary"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-semibold text-on-surface flex justify-between">
                  <span>Sueño Profundo</span>
                  <span className="text-secondary font-bold tabular-nums">
                    {Math.floor(draftSleep / 60)}h {String(draftSleep % 60).padStart(2, '0')}m
                  </span>
                </span>
                <span className="text-xs text-on-surface-variant">
                  Tiempo de sueño reparador que ayuda a recuperar los músculos.
                </span>
                <input
                  type="range"
                  min={45}
                  max={180}
                  value={draftSleep}
                  onChange={(e) => setDraftSleep(Number(e.target.value))}
                  className="accent-secondary"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => {
                onUpdateBiometrics(draftHrv, draftSleep);
                setBiometricModalOpen(false);
                onNotify('Datos de descanso de hoy actualizados');
              }}
              className="w-full min-h-[48px] py-3 rounded-xl bg-primary text-on-primary font-bold text-sm"
            >
              Recalcular Energía de Hoy
            </button>
          </div>
        </div>
      )}

      {/* Modal: Análisis Nutricional IA con Gemini */}
      {nutritionModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nutrition-modal-title"
          className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-5 overflow-y-auto"
        >
          <div className="bg-surface-container-lowest rounded-2xl p-6 w-full max-w-lg flex flex-col gap-4 border border-outline-variant/40 shadow-2xl my-auto">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3
                  id="nutrition-modal-title"
                  className="text-xl font-bold text-on-surface font-display"
                >
                  Análisis Nutricional por Foto
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Calcula calorías, proteínas y energía de tu plato
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar análisis nutricional"
                onClick={() => setNutritionModalOpen(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <label className="flex flex-col gap-1 text-xs font-semibold text-on-surface-variant">
              Contexto de la comida
              <input
                type="text"
                value={mealContext}
                onChange={(e) => setMealContext(e.target.value)}
                placeholder="Ej. Post-entrenamiento de calistenia"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant/40 px-3.5 py-2.5 text-sm text-on-surface focus:outline-2 focus:outline-secondary"
              />
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]">upload_file</span>
                Subir Foto de Comida
              </button>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => void handleUseSampleMeal()}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-sm font-bold flex items-center justify-center gap-2 hover:bg-surface-container disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  restaurant
                </span>
                Probar Bowl Ejemplo
              </button>
            </div>

            {previewSrc && (
              <div className="relative rounded-xl overflow-hidden border border-outline-variant/30 h-44 bg-surface-container-low">
                <img
                  src={previewSrc}
                  alt="Vista previa de la comida"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-primary/60 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-on-primary">
                    <span className="material-symbols-outlined text-[28px] animate-spin">
                      progress_activity
                    </span>
                    <span className="text-sm font-bold">Calculando calorías, proteínas y energía...</span>
                  </div>
                )}
              </div>
            )}

            {analysisError && (
              <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-sm font-medium border border-error/25">
                {analysisError}
              </div>
            )}

            {pendingResult && (
              <div className="flex flex-col gap-3 bg-surface-container-low p-4 rounded-xl border border-outline-variant/30">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-base text-on-surface">
                      {pendingResult.dishName}
                    </h4>
                    <p className="text-xs text-secondary font-bold">
                      {pendingResult.leucineThresholdMet
                        ? 'Excelente dosis de proteína para fortalecer tus músculos'
                        : 'Buen aporte; puedes sumar un poco más de proteína hoy'}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-secondary tabular-nums whitespace-nowrap">
                    +{pendingResult.rankingPoints} pts
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-surface-container-lowest p-2 rounded-lg border border-outline-variant/20">
                    <span className="text-[11px] text-on-surface-variant block">Proteína</span>
                    <span className="text-sm font-bold text-secondary tabular-nums">
                      {pendingResult.proteinGrams}g
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest p-2 rounded-lg border border-outline-variant/20">
                    <span className="text-[11px] text-on-surface-variant block">Carbs</span>
                    <span className="text-sm font-bold text-on-surface tabular-nums">
                      {pendingResult.carbsGrams}g
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest p-2 rounded-lg border border-outline-variant/20">
                    <span className="text-[11px] text-on-surface-variant block">Grasas</span>
                    <span className="text-sm font-bold text-on-surface tabular-nums">
                      {pendingResult.fatsGrams}g
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest p-2 rounded-lg border border-outline-variant/20">
                    <span className="text-[11px] text-on-surface-variant block">Energía</span>
                    <span className="text-sm font-bold text-on-surface tabular-nums">
                      {pendingResult.calories} kcal
                    </span>
                  </div>
                </div>

                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {pendingResult.insight}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    onAddMeal(pendingResult);
                    setNutritionModalOpen(false);
                    onNotify(
                      `+${pendingResult.proteinGrams}g proteína y +${pendingResult.rankingPoints} pts registrados`
                    );
                  }}
                  className="w-full min-h-[44px] py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-bold hover:opacity-95 transition-opacity"
                >
                  Registrar Comida en mi Día
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
