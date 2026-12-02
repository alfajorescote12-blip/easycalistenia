import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { SAMPLE_MEAL_IMAGE_PATH } from '../data/programData';
import type { MealAnalysisResult, RankingEntry } from '../types';
import { playAlert, playSuccess, playTap } from '../utils/soundEffects';

interface NutricionViewProps {
  proteinGrams: number;
  proteinGoal: number;
  caloriesToday: number;
  caloriesGoal: number;
  carbsToday: number;
  fatsToday: number;
  rankingPoints: number;
  meals: MealAnalysisResult[];
  rankingEntries: RankingEntry[];
  onAddMeal: (meal: MealAnalysisResult) => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const MEAL_SLOTS = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena / Post-Entreno'] as const;

export function NutricionView({
  proteinGrams,
  proteinGoal,
  caloriesToday,
  caloriesGoal,
  carbsToday,
  fatsToday,
  rankingPoints,
  meals,
  rankingEntries,
  onAddMeal,
  onNotify,
}: NutricionViewProps) {
  const [selectedSlot, setSelectedSlot] = useState<string>('Almuerzo');
  const [notes, setNotes] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [pendingResult, setPendingResult] = useState<MealAnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const proteinPct = Math.min(100, Math.round((proteinGrams / proteinGoal) * 100));
  const caloriesPct = Math.min(100, Math.round((caloriesToday / caloriesGoal) * 100));

  const runGeminiAnalysis = async (base64DataUrl: string, mimeType: string) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setPendingResult(null);
    setPreviewSrc(base64DataUrl);

    try {
      const contextText = [selectedSlot, notes.trim()].filter(Boolean).join(' · ');
      const response = await fetch('/api/nutrition/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64DataUrl,
          mimeType,
          mealContext: contextText || 'Comida saludable para entrenamiento',
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'No se pudo analizar la fotografía.');
      }

      const result: MealAnalysisResult = {
        id: `meal-${Date.now()}`,
        dishName: payload.dishName,
        mealSlot: selectedSlot,
        proteinGrams: Math.round(Number(payload.proteinGrams) || 0),
        carbsGrams: Math.round(Number(payload.carbsGrams) || 0),
        fatsGrams: Math.round(Number(payload.fatsGrams) || 0),
        calories: Math.round(Number(payload.calories) || 0),
        leucineThresholdMet: Boolean(payload.leucineThresholdMet),
        synthesisScore: Math.round(Number(payload.synthesisScore) || 82),
        rankingPoints: Math.round(Number(payload.rankingPoints) || 15),
        insight: payload.insight || 'Comida analizada con éxito.',
        timestamp: new Date().toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        previewUrl: base64DataUrl,
      };
      setPendingResult(result);
      playSuccess();
    } catch (err) {
      playAlert();
      const msg =
        err instanceof Error ? err.message : 'Error al conectar con el análisis nutricional.';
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
      setAnalysisError('No se pudo cargar la foto de ejemplo.');
    }
  };

  const handleSaveAnalyzedMeal = () => {
    if (!pendingResult) return;
    onAddMeal(pendingResult);
    onNotify(
      `¡+${pendingResult.rankingPoints} pts sumados al Ranking de Entrenados! (${pendingResult.calories} kcal · ${pendingResult.proteinGrams}g proteína)`
    );
    setPendingResult(null);
    setPreviewSrc(null);
    setNotes('');
  };

  const sortedRanking = [...rankingEntries].sort((a, b) => b.points - a.points);
  const userRank = sortedRanking.findIndex((r) => r.isCurrentUser) + 1;

  return (
    <div className="flex flex-col gap-6">
      {/* Friendly Banner */}
      <section className="bg-surface-container-lowest rounded-3xl p-6 sm:p-7 border border-outline-variant/30 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary">
            Nutrición IA · Calorías, Macros y Ranking
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-display mt-1">
            Sube tu Plato y Suma Puntos Saludables
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant mt-1.5 leading-relaxed">
            Toma o sube una foto de tu comida. Nuestra IA calcula las calorías y macronutrientes
            para premiar tus buenos hábitos en el Ranking de los Entrenados.
          </p>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-3.5 flex items-center gap-3 shrink-0">
          <div className="w-11 h-11 rounded-2xl bg-secondary text-on-secondary flex items-center justify-center">
            <span className="material-symbols-outlined material-symbols-filled text-[22px]">
              military_tech
            </span>
          </div>
          <div>
            <span className="text-xs font-semibold text-on-surface-variant block">
              Tu Posición · #{userRank}
            </span>
            <span className="text-xl font-extrabold text-secondary tabular-nums font-display">
              {rankingPoints} pts
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Visible Photo Upload Studio + Analysis Result + Daily Macros */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Visible Photo Upload Card */}
          <section className="bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant/30 shadow-sm flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]">add_a_photo</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-on-surface font-display">
                    Analizar Foto de Comida
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Elige el momento del día y sube la imagen de tu plato
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-secondary">IA Activa</span>
            </div>

            {/* Meal Slot Selector */}
            <div className="flex flex-wrap gap-2">
              {MEAL_SLOTS.map((slot) => {
                const isSelected = selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      playTap();
                      setSelectedSlot(slot);
                    }}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>

            {/* Dropzone / Upload Area */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="rounded-2xl border-2 border-dashed border-secondary/40 bg-emerald-50/40 p-6 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-14 h-14 rounded-full bg-surface-container-lowest border border-emerald-200 flex items-center justify-center text-secondary shadow-xs">
                <span className="material-symbols-outlined text-[30px]">photo_camera</span>
              </div>
              <div>
                <p className="text-base font-bold text-on-surface font-display">
                  Sube o toma una foto de lo que vas a comer
                </p>
                <p className="text-xs text-on-surface-variant mt-1">
                  La IA detectará ingredientes, calorías totales, proteínas, carbohidratos y grasas.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-primary text-on-primary text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[20px] text-secondary-fixed-dim">
                    upload_file
                  </span>
                  <span>Subir Foto desde Dispositivo</span>
                </button>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => void handleUseSampleMeal()}
                  className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface text-sm font-bold flex items-center justify-center gap-2 hover:bg-surface-container-low disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[20px] text-secondary">
                    restaurant
                  </span>
                  <span>Probar con Bowl Saludable</span>
                </button>
              </div>
            </div>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-on-surface-variant">
              Nota opcional sobre el plato (ayuda a ser aún más preciso)
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Arroz con pollo, aguacate y ensalada después de entrenar"
                className="w-full min-h-[44px] rounded-xl bg-surface-container-low border border-outline-variant/40 px-3.5 text-sm text-on-surface focus:outline-2 focus:outline-secondary"
              />
            </label>

            {/* Preview & Loading */}
            {previewSrc && (
              <div className="relative rounded-2xl overflow-hidden border border-outline-variant/30 h-56 bg-surface-container-low">
                <img
                  src={previewSrc}
                  alt="Comida lista para analizar"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-primary/65 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-on-primary">
                    <span className="material-symbols-outlined text-[32px] animate-spin">
                      progress_activity
                    </span>
                    <span className="text-sm font-bold">
                      Calculando calorías, macros y puntos de energía...
                    </span>
                  </div>
                )}
              </div>
            )}

            {analysisError && (
              <div className="p-4 rounded-2xl bg-error-container text-on-error-container text-sm font-medium border border-error/25">
                {analysisError}
              </div>
            )}

            {/* AI Results Card */}
            {pendingResult && (
              <div className="bg-surface-container-low rounded-2xl p-5 border border-secondary/30 flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-secondary">
                      {pendingResult.mealSlot} · Puntuación Nutritiva {pendingResult.synthesisScore}
                      /100
                    </span>
                    <h4 className="text-xl font-bold text-on-surface font-display mt-0.5">
                      {pendingResult.dishName}
                    </h4>
                  </div>
                  <div className="px-3.5 py-1.5 rounded-xl bg-secondary text-on-secondary text-sm font-extrabold tabular-nums">
                    +{pendingResult.rankingPoints} pts Ranking
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="bg-surface-container-lowest p-3 rounded-xl border border-outline-variant/25 text-center">
                    <span className="text-xs text-on-surface-variant block font-semibold">
                      Calorías
                    </span>
                    <span className="text-lg font-extrabold text-on-surface tabular-nums font-display">
                      {pendingResult.calories} kcal
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest p-3 rounded-xl border border-emerald-200 text-center">
                    <span className="text-xs text-secondary block font-semibold">
                      Proteína (Fuerza)
                    </span>
                    <span className="text-lg font-extrabold text-secondary tabular-nums font-display">
                      {pendingResult.proteinGrams} g
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest p-3 rounded-xl border border-amber-200 text-center">
                    <span className="text-xs text-amber-700 block font-semibold">
                      Carbs (Energía)
                    </span>
                    <span className="text-lg font-extrabold text-amber-700 tabular-nums font-display">
                      {pendingResult.carbsGrams} g
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest p-3 rounded-xl border border-sky-200 text-center">
                    <span className="text-xs text-sky-700 block font-semibold">
                      Grasas (Salud)
                    </span>
                    <span className="text-lg font-extrabold text-sky-700 tabular-nums font-display">
                      {pendingResult.fatsGrams} g
                    </span>
                  </div>
                </div>

                <p className="text-sm text-on-surface leading-relaxed bg-surface-container-lowest p-3.5 rounded-xl border border-outline-variant/20">
                  {pendingResult.insight}
                </p>

                <button
                  type="button"
                  onClick={handleSaveAnalyzedMeal}
                  className="w-full min-h-[48px] py-3 px-4 rounded-2xl bg-secondary text-on-secondary text-sm font-bold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity shadow-sm"
                >
                  <span className="material-symbols-outlined text-[20px]">check_circle</span>
                  <span>Confirmar Comida y Sumar +{pendingResult.rankingPoints} pts al Ranking</span>
                </button>
              </div>
            )}
          </section>

          {/* Daily Nutrition Summary & Meal History */}
          <section className="bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant/30 shadow-xs flex flex-col gap-4">
            <h3 className="text-lg font-bold text-on-surface font-display">
              Tu Energía y Macros de Hoy
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/20 flex flex-col gap-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-on-surface">Proteína para Músculos</span>
                  <span className="text-secondary tabular-nums">
                    {proteinGrams}g / {proteinGoal}g
                  </span>
                </div>
                <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div
                    className="h-full bg-secondary rounded-full transition-all duration-300"
                    style={{ width: `${proteinPct}%` }}
                  />
                </div>
              </div>

              <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/20 flex flex-col gap-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-on-surface">Calorías del Día</span>
                  <span className="text-amber-700 tabular-nums">
                    {caloriesToday} / {caloriesGoal} kcal
                  </span>
                </div>
                <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-600 rounded-full transition-all duration-300"
                    style={{ width: `${caloriesPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-semibold text-on-surface-variant tabular-nums">
              <span>Carbohidratos acumulados: {carbsToday}g</span>
              <span aria-hidden="true">·</span>
              <span>Grasas saludables: {fatsToday}g</span>
            </div>

            {meals.length === 0 ? (
              <div className="bg-surface-container-low rounded-2xl p-5 text-center text-sm text-on-surface-variant">
                Aún no has subido fotos de comida hoy. ¡Analiza tu primer plato arriba para sumar
                puntos en el ranking!
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {meals.map((meal) => (
                  <article
                    key={meal.id}
                    className="flex items-center justify-between gap-3 bg-surface-container-low p-3.5 rounded-2xl border border-outline-variant/20"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {meal.previewUrl ? (
                        <img
                          src={meal.previewUrl}
                          alt={meal.dishName}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-outline-variant/30"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined">restaurant</span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-on-surface truncate">
                          {meal.dishName}
                        </p>
                        <p className="text-xs text-on-surface-variant tabular-nums">
                          {meal.mealSlot || 'Comida'} · {meal.calories} kcal · P {meal.proteinGrams}g
                          · C {meal.carbsGrams}g · G {meal.fatsGrams}g
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-secondary tabular-nums whitespace-nowrap shrink-0">
                      +{meal.rankingPoints} pts
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right 5 Cols: Ranking de los Entrenados */}
        <aside className="lg:col-span-5 bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant/30 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                Comunidad Saludable
              </span>
              <h3 className="text-xl font-bold text-on-surface font-display">
                Ranking de los Entrenados
              </h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                emoji_events
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            Cada plato equilibrado analizado por la IA y cada serie completada suma puntos de
            constancia y bienestar para motivarnos en equipo.
          </p>

          <div className="flex flex-col gap-2.5">
            {sortedRanking.map((entry, idx) => {
              const rankNum = idx + 1;
              return (
                <div
                  key={entry.id}
                  className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 border transition-all ${
                    entry.isCurrentUser
                      ? 'bg-emerald-50/80 border-secondary/40 shadow-xs'
                      : 'bg-surface-container-low border-outline-variant/20'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 ${
                        rankNum === 1
                          ? 'bg-amber-500 text-white'
                          : rankNum === 2
                            ? 'bg-slate-400 text-white'
                            : rankNum === 3
                              ? 'bg-amber-700 text-white'
                              : 'bg-surface-container-highest text-on-surface-variant'
                      }`}
                    >
                      {rankNum}
                    </span>
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        entry.isCurrentUser
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-primary text-on-primary'
                      }`}
                    >
                      {entry.initials}
                    </div>
                    <div className="min-w-0">
                      <span className="text-sm font-bold text-on-surface block truncate">
                        {entry.name}
                      </span>
                      <span className="text-[11px] text-on-surface-variant block truncate tabular-nums">
                        {entry.highlightLabel} · {entry.mealsLogged} fotos · {entry.streakDays}d
                      </span>
                    </div>
                  </div>

                  <span className="text-sm font-extrabold text-secondary tabular-nums whitespace-nowrap shrink-0">
                    {entry.points} pts
                  </span>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
