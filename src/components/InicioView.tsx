import {
  INICIO_NUTRITION_ILLUSTRATION_PATH,
  INICIO_SPORT_ILLUSTRATION_PATH,
} from '../data/programData';
import type { MotivationPair } from '../types';

interface InicioViewProps {
  motivation: MotivationPair;
  readinessPct: number;
  rankingPoints: number;
  mealsLoggedToday: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRefreshMotivation: () => void;
  onEnterHoy: () => void;
  onGoNutrition: () => void;
  onGoTrain: () => void;
}

export function InicioView({
  motivation,
  readinessPct,
  rankingPoints,
  mealsLoggedToday,
  soundEnabled,
  onToggleSound,
  onRefreshMotivation,
  onEnterHoy,
  onGoNutrition,
  onGoTrain,
}: InicioViewProps) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? '¡Buenos días, Atleta!'
      : hour < 20
        ? '¡Buenas tardes, Atleta!'
        : '¡Buenas noches, Atleta!';

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-between px-5 sm:px-8 py-8 sm:py-10 pb-24">
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-6 my-auto">
        {/* Top Brand & Friendly Greeting */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-secondary text-on-secondary flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined material-symbols-filled text-[26px]">
                accessibility_new
              </span>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-secondary block">
                Easycalistenia · Movimiento & Nutrición
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-display">
                {greeting}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
              title={soundEnabled ? 'Sonidos activados' : 'Sonidos silenciados'}
              className="min-h-[44px] min-w-[44px] px-3 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface hover:bg-surface-container-low flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-secondary text-[20px]">
                {soundEnabled ? 'volume_up' : 'volume_off'}
              </span>
              <span className="hidden sm:inline text-xs font-bold">
                {soundEnabled ? 'Sonido' : 'Silencio'}
              </span>
            </button>

            <button
              type="button"
              onClick={onRefreshMotivation}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 text-sm font-bold text-on-surface hover:bg-surface-container-low flex items-center gap-2 transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-secondary text-[20px]">
                autorenew
              </span>
              <span>Nueva frase</span>
            </button>
          </div>
        </header>

        {/* Central Motivational Hero Card */}
        <section className="bg-surface-container-lowest rounded-3xl p-6 sm:p-7 border border-outline-variant/30 shadow-sm flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                Inspiración de Hoy
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-display mt-0.5 text-balance">
                {motivation.theme}
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs sm:text-sm font-bold text-on-surface-variant tabular-nums">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  bolt
                </span>
                Energía {readinessPct}%
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-600 text-[20px]">
                  military_tech
                </span>
                {rankingPoints} pts Ranking
              </span>
            </div>
          </div>

          {/* Two Illustrated Pillars: Sport + Nutrition */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <article className="bg-emerald-50/60 rounded-2xl p-4 sm:p-5 border border-emerald-200/70 flex flex-col gap-3.5">
              <div className="w-full h-44 rounded-xl overflow-hidden bg-surface border border-emerald-200/50">
                <img
                  src={INICIO_SPORT_ILLUSTRATION_PATH}
                  alt="Ilustración de entrenamiento alegre en barras de calistenia"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                    directions_run
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-on-surface font-display">
                  ¿Por qué hacemos deporte?
                </h3>
              </div>
              <p className="text-sm sm:text-base font-medium text-on-surface leading-snug">
                “{motivation.sportWhy}”
              </p>
            </article>

            <article className="bg-amber-50/60 rounded-2xl p-4 sm:p-5 border border-amber-200/80 flex flex-col gap-3.5">
              <div className="w-full h-44 rounded-xl overflow-hidden bg-surface border border-amber-200/60">
                <img
                  src={INICIO_NUTRITION_ILLUSTRATION_PATH}
                  alt="Ilustración de plato saludable y colorido con agua"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                    restaurant
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-on-surface font-display">
                  ¿Por qué nos alimentamos bien?
                </h3>
              </div>
              <p className="text-sm sm:text-base font-medium text-on-surface leading-snug">
                “{motivation.nutritionWhy}”
              </p>
            </article>
          </div>

          {/* Short Daily Challenge Strip */}
          <div className="bg-surface-container-low rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 border border-outline-variant/25">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-secondary text-[22px] shrink-0">
                wb_sunny
              </span>
              <p className="text-sm font-semibold text-on-surface">
                {motivation.dailyChallenge}
              </p>
            </div>
            <span className="text-xs font-bold text-secondary tabular-nums">
              Fotos IA hoy: {mealsLoggedToday}
            </span>
          </div>
        </section>

        {/* Friendly Action Paths */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={onEnterHoy}
            className="min-h-[64px] p-5 rounded-2xl bg-primary text-on-primary flex items-center justify-between gap-3 hover:opacity-95 transition-opacity shadow-md text-left"
          >
            <div>
              <span className="text-xs text-secondary-fixed-dim font-bold block">
                Panel Principal
              </span>
              <span className="text-lg font-bold font-display">Comenzar mi Día</span>
            </div>
            <span className="material-symbols-outlined text-[24px]">arrow_forward</span>
          </button>

          <button
            type="button"
            onClick={onGoNutrition}
            className="min-h-[64px] p-5 rounded-2xl bg-secondary text-on-secondary flex items-center justify-between gap-3 hover:opacity-95 transition-opacity shadow-md text-left"
          >
            <div>
              <span className="text-xs text-secondary-container font-bold block">
                IA Calorías & Ranking
              </span>
              <span className="text-lg font-bold font-display">Subir Foto de Comida</span>
            </div>
            <span className="material-symbols-outlined text-[24px]">photo_camera</span>
          </button>

          <button
            type="button"
            onClick={onGoTrain}
            className="min-h-[64px] p-5 rounded-2xl bg-surface-container-lowest border-2 border-outline-variant/40 text-on-surface flex items-center justify-between gap-3 hover:border-secondary transition-colors shadow-xs text-left"
          >
            <div>
              <span className="text-xs text-secondary font-bold block">
                Movimiento Guiado
              </span>
              <span className="text-lg font-bold font-display">Ir a Entrenar</span>
            </div>
            <span className="material-symbols-outlined text-secondary text-[24px]">
              fitness_center
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
