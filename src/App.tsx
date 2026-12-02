import { useCallback, useEffect, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import { CoachBubble } from './components/CoachBubble';
import { ComunidadView } from './components/ComunidadView';
import { EducarView } from './components/EducarView';
import { EntrenarView } from './components/EntrenarView';
import { HoyView } from './components/HoyView';
import { InicioView } from './components/InicioView';
import { LogrosView } from './components/LogrosView';
import { NutricionView } from './components/NutricionView';
import { ProgresionView } from './components/ProgresionView';
import { ToastBanner } from './components/ToastBanner';
import {
  INITIAL_COMPANIONS,
  INITIAL_EFFORT_ROOMS,
  INITIAL_MASTERY_MILESTONES,
  INITIAL_PROGRESSION_PATTERNS,
  INITIAL_RANKING_ENTRIES,
  INITIAL_SESSION_EXERCISES,
  INITIAL_TECHNICAL_POSTS,
  MOTIVATION_PAIRS,
} from './data/programData';
import type {
  Companion,
  EffortRoom,
  FocusMode,
  LeverageOption,
  MasteryMilestone,
  MasteryNote,
  MealAnalysisResult,
  PatternId,
  ProgressionPattern,
  RankingEntry,
  SessionExercise,
  TabId,
  TechnicalPost,
  ToastMessage,
} from './types';
import {
  isSoundEnabled,
  playAlert,
  playSuccess,
  playTap,
  setSoundEnabled,
} from './utils/soundEffects';

function pickFreshMotivationIndex(): number {
  try {
    const lastId = window.localStorage.getItem('easycalistenia_last_motivation');
    const candidates = MOTIVATION_PAIRS.map((m, i) => ({ id: m.id, i })).filter(
      (item) => item.id !== lastId
    );
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? {
      id: MOTIVATION_PAIRS[0].id,
      i: 0,
    };
    window.localStorage.setItem('easycalistenia_last_motivation', chosen.id);
    return chosen.i;
  } catch {
    return Math.floor(Math.random() * MOTIVATION_PAIRS.length);
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('inicio');
  const [motivationIndex, setMotivationIndex] = useState<number>(() =>
    pickFreshMotivationIndex()
  );
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());

  // Toast notifications
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    if (tone === 'error') {
      playAlert();
    }
    setToast({ id: Date.now(), text, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const handleSelectTab = (tab: TabId) => {
    playTap();
    setActiveTab(tab);
  };

  // Hoy & Readiness state
  const [hrvMs, setHrvMs] = useState(78);
  const [deepSleepMinutes, setDeepSleepMinutes] = useState(138); // 2h 18m
  const [readinessPct, setReadinessPct] = useState(88);
  const [headerReadinessPct, setHeaderReadinessPct] = useState(94);
  const [steps, setSteps] = useState(6420);
  const stepsGoal = 8000;
  const [activeFocus, setActiveFocus] = useState<FocusMode>('hipertrofia');

  // Nutrition AI & Ranking state
  const [proteinGrams, setProteinGrams] = useState(42);
  const proteinGoal = 160;
  const [caloriesToday, setCaloriesToday] = useState(640);
  const caloriesGoal = 2200;
  const [carbsToday, setCarbsToday] = useState(78);
  const [fatsToday, setFatsToday] = useState(18);
  const [rankingPoints, setRankingPoints] = useState(108);
  const [meals, setMeals] = useState<MealAnalysisResult[]>([]);

  // Progresión state
  const [patterns, setPatterns] = useState<Record<PatternId, ProgressionPattern>>(
    INITIAL_PROGRESSION_PATTERNS as Record<PatternId, ProgressionPattern>
  );
  const [checkedCriteria, setCheckedCriteria] = useState<Record<string, boolean>>({
    'tir-4-1': true,
    'tir-4-2': true,
    'emp-4-1': true,
    'emp-4-2': true,
    'sen-4-1': true,
    'fon-4-1': true,
    'cor-4-1': true,
  });
  const [selectedLever, setSelectedLever] = useState<LeverageOption>('media');

  // Entrenar state
  const [exercises, setExercises] = useState<SessionExercise[]>(INITIAL_SESSION_EXERCISES);

  // Educar state
  const [weeklyFrequency, setWeeklyFrequency] = useState<3 | 4 | 5>(4);
  const [completedModules, setCompletedModules] = useState<Record<string, boolean>>({});

  // Comunidad state
  const [rooms, setRooms] = useState<EffortRoom[]>(INITIAL_EFFORT_ROOMS);
  const [posts, setPosts] = useState<TechnicalPost[]>(INITIAL_TECHNICAL_POSTS);
  const [companions, setCompanions] = useState<Companion[]>(INITIAL_COMPANIONS);

  // Logros state
  const [raiScore, setRaiScore] = useState(18.4);
  const [unlockedPatternsCount, setUnlockedPatternsCount] = useState(5);
  const [milestones, setMilestones] = useState<MasteryMilestone[]>(INITIAL_MASTERY_MILESTONES);
  const [masteryNotes, setMasteryNotes] = useState<MasteryNote[]>([
    {
      id: 'note-1',
      pattern: 'Tirón Vertical',
      date: 'Hoy',
      text: 'Hombros bien abajo y firmes desde el inicio antes de empezar a subir en la barra.',
    },
  ]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  const handleRefreshMotivation = () => {
    playTap();
    setMotivationIndex((prev) => (prev + 1) % MOTIVATION_PAIRS.length);
  };

  // Handlers
  const handleUpdateBiometrics = (newHrv: number, newSleepMin: number) => {
    playSuccess();
    setHrvMs(newHrv);
    setDeepSleepMinutes(newSleepMin);
    const computed = Math.min(
      99,
      Math.max(55, Math.round(52 + (newHrv - 50) * 0.55 + (newSleepMin / 160) * 20))
    );
    setReadinessPct(computed);
    setHeaderReadinessPct(Math.min(99, computed + 4));
  };

  const handleAddSteps = (delta: number) => {
    playSuccess();
    setSteps((prev) => prev + delta);
  };

  const handleAddMeal = (meal: MealAnalysisResult) => {
    playSuccess();
    setMeals((prev) => [meal, ...prev]);
    setProteinGrams((prev) => prev + meal.proteinGrams);
    setCaloriesToday((prev) => prev + meal.calories);
    setCarbsToday((prev) => prev + meal.carbsGrams);
    setFatsToday((prev) => prev + meal.fatsGrams);
    setRankingPoints((prev) => prev + meal.rankingPoints);
  };

  const handleToggleCriterion = (criterionId: string) => {
    playTap();
    setCheckedCriteria((prev) => ({
      ...prev,
      [criterionId]: !prev[criterionId],
    }));
  };

  const handleValidateLevel = (patternId: PatternId, levelNumber: number) => {
    const pattern = patterns[patternId];
    const targetLevel = pattern.levels.find((l) => l.level === levelNumber);
    if (!targetLevel) return;

    const allChecked = targetLevel.criteria.every((c) => checkedCriteria[c.id]);
    if (!allChecked) {
      playAlert();
            notify(
              'Marca los 3 puntos clave de postura para completar este nivel.',
              'info'
            );
            return;
          }

          playSuccess();
          if (targetLevel.status === 'active') {
            setPatterns((prev) => {
              const current = prev[patternId];
              const updatedLevels = current.levels.map((lvl) => {
                if (lvl.level === levelNumber) {
                  return { ...lvl, status: 'completed' as const, targetLabel: 'Validado' };
                }
                if (lvl.level === levelNumber + 1 && lvl.status === 'locked') {
                  return { ...lvl, status: 'active' as const, targetLabel: 'En Progreso' };
                }
                return lvl;
              });
              return {
                ...prev,
                [patternId]: { ...current, levels: updatedLevels },
              };
            });
            setUnlockedPatternsCount((c) => Math.min(8, c + 1));
            setRaiScore((s) => Number((s + 0.4).toFixed(1)));
            setRankingPoints((p) => p + 15);
            setMilestones((prev) => [
              {
                id: `ms-${Date.now()}`,
                title: targetLevel.name,
                patternTag: pattern.label,
                summary: 'Postura y técnica revisadas por completo',
                detail: 'Completado hoy • Rango Completo',
                status: 'consolidated',
                tone: 'emerald',
                icon: 'verified',
              },
              ...prev,
            ]);
            notify(`¡Nivel ${levelNumber} completado! Siguiente paso desbloqueado (+15 pts).`);
          } else {
            notify('Puntos clave guardados. ¡Buen seguimiento!');
          }
        };

        const handleLogSet = (exerciseId: string, reps: number, rir: number) => {
          setExercises((prev) =>
            prev.map((ex) => {
              if (ex.id !== exerciseId) return ex;
              let activatedNext = false;
              const updatedSets = ex.sets.map((s) => {
                if (s.status === 'active') {
                  return {
                    ...s,
                    reps,
                    rir,
                    note: `Guardaste ${rir} ${rir === 1 ? 'rep' : 'reps'} · Registrado`,
                    status: 'done' as const,
                  };
                }
          if (s.status === 'pending' && !activatedNext) {
            activatedNext = true;
            return {
              ...s,
              note: 'En ejecución',
              status: 'active' as const,
            };
          }
          return s;
        });
        return { ...ex, sets: updatedSets };
      })
    );
    setRankingPoints((p) => p + 4);
  };

  const handleAdjustLeverage = (exerciseId: string) => {
    playTap();
    setExercises((prev) =>
      prev.map((ex) => (ex.id === exerciseId ? { ...ex, fatigueAlert: false } : ex))
    );
  };

  const handleToggleJoinRoom = (roomId: string) => {
    playSuccess();
    setRooms((prev) =>
      prev.map((room) => {
        if (room.id !== roomId) return room;
        const nextJoined = !room.joined;
        notify(
          nextJoined
            ? `Te uniste a la sala "${room.title}"`
            : `Saliste de la sala "${room.title}"`,
          'info'
        );
        return {
          ...room,
          joined: nextJoined,
          participants: nextJoined
            ? Math.min(room.capacity, room.participants + 1)
            : Math.max(1, room.participants - 1),
        };
      })
    );
  };

  const handleToggleValidatePost = (postId: string) => {
    playSuccess();
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextVal = !p.validatedByMe;
        return {
          ...p,
          validatedByMe: nextVal,
          validationsCount: nextVal ? p.validationsCount + 1 : p.validationsCount - 1,
        };
      })
    );
  };

  const handleAddPostFeedback = (postId: string, text: string) => {
    playSuccess();
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          feedbacks: [
            ...p.feedbacks,
            {
              id: `fb-${Date.now()}`,
              author: 'Tú',
              text,
              timeAgo: 'ahora',
            },
          ],
        };
      })
    );
    notify('Comentario publicado');
  };

  const handleSendCue = (companionId: string, cueText: string) => {
    playSuccess();
    setCompanions((prev) =>
      prev.map((c) => (c.id === companionId ? { ...c, lastCueSent: cueText } : c))
    );
    notify(`Consejo enviado: "${cueText}"`);
  };

  const handleAddMasteryNote = (text: string, pattern: string) => {
    playSuccess();
    setMasteryNotes((prev) => [
      {
        id: `note-${Date.now()}`,
        text,
        pattern,
        date: 'Hoy',
      },
      ...prev,
    ]);
    setRaiScore((s) => Number((s + 0.2).toFixed(1)));
    notify('Nota de dominio registrada en tu historial');
  };

  const rankingEntries: RankingEntry[] = [
    ...INITIAL_RANKING_ENTRIES,
    {
      id: 'rank-user',
      name: 'Tú (Atleta)',
      initials: 'TÚ',
      points: rankingPoints,
      mealsLogged: 4 + meals.length,
      streakDays: 6,
      highlightLabel: meals.length > 0 ? 'Plato Analizado Hoy' : 'Listo para Sumar',
      isCurrentUser: true,
    },
  ];

  if (activeTab === 'inicio') {
    return (
      <>
        <InicioView
          motivation={MOTIVATION_PAIRS[motivationIndex]}
          readinessPct={readinessPct}
          rankingPoints={rankingPoints}
          mealsLoggedToday={meals.length}
          soundEnabled={soundOn}
          onToggleSound={handleToggleSound}
          onRefreshMotivation={handleRefreshMotivation}
          onEnterHoy={() => handleSelectTab('hoy')}
          onGoNutrition={() => handleSelectTab('nutricion')}
          onGoTrain={() => handleSelectTab('entrenar')}
        />
        <CoachBubble />
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      readinessPct={headerReadinessPct}
      soundEnabled={soundOn}
      onToggleSound={handleToggleSound}
    >
      {activeTab === 'hoy' && (
        <HoyView
          readinessPct={readinessPct}
          hrvMs={hrvMs}
          deepSleepMinutes={deepSleepMinutes}
          steps={steps}
          stepsGoal={stepsGoal}
          activeFocus={activeFocus}
          proteinGrams={proteinGrams}
          proteinGoal={proteinGoal}
          rankingPoints={rankingPoints}
          meals={meals}
          onAddSteps={handleAddSteps}
          onUpdateBiometrics={handleUpdateBiometrics}
          onApplyFocus={(focus) => {
            playSuccess();
            setActiveFocus(focus);
          }}
          onAddMeal={handleAddMeal}
          onStartWorkout={() => handleSelectTab('entrenar')}
          onOpenNutricion={() => handleSelectTab('nutricion')}
          onOpenInicio={() => handleSelectTab('inicio')}
          onOpenLogros={() => handleSelectTab('logros')}
          onNotify={notify}
        />
      )}

      {activeTab === 'progreso' && (
        <ProgresionView
          patterns={patterns}
          checkedCriteria={checkedCriteria}
          selectedLever={selectedLever}
          onToggleCriterion={handleToggleCriterion}
          onSelectLever={(lever) => {
            playTap();
            setSelectedLever(lever);
            notify(
              `Nivel de ayuda ajustado: ${
                lever === 'ninguna'
                  ? 'Sin Banda'
                  : lever === 'media'
                    ? 'Banda Media'
                    : 'Banda Pesada'
              }`,
              'info'
            );
          }}
          onValidateLevel={handleValidateLevel}
        />
      )}

      {activeTab === 'entrenar' && (
        <EntrenarView
          exercises={exercises}
          activeFocus={activeFocus}
          onLogSet={handleLogSet}
          onAdjustLeverage={handleAdjustLeverage}
          onNotify={notify}
        />
      )}

      {activeTab === 'nutricion' && (
        <NutricionView
          proteinGrams={proteinGrams}
          proteinGoal={proteinGoal}
          caloriesToday={caloriesToday}
          caloriesGoal={caloriesGoal}
          carbsToday={carbsToday}
          fatsToday={fatsToday}
          rankingPoints={rankingPoints}
          meals={meals}
          rankingEntries={rankingEntries}
          onAddMeal={handleAddMeal}
          onNotify={notify}
        />
      )}

      {activeTab === 'educar' && (
        <EducarView
          weeklyFrequency={weeklyFrequency}
          completedModules={completedModules}
          onSelectFrequency={(days) => {
            playTap();
            setWeeklyFrequency(days);
            notify(`Frecuencia semanal ajustada a ${days} días`);
          }}
          onToggleModuleCompleted={(moduleId) => {
            playSuccess();
            setCompletedModules((prev) => ({
              ...prev,
              [moduleId]: !prev[moduleId],
            }));
          }}
        />
      )}

      {activeTab === 'comunidad' && (
        <ComunidadView
          rooms={rooms}
          posts={posts}
          companions={companions}
          onToggleJoinRoom={handleToggleJoinRoom}
          onToggleValidatePost={handleToggleValidatePost}
          onAddPostFeedback={handleAddPostFeedback}
          onSendCue={handleSendCue}
        />
      )}

      {activeTab === 'logros' && (
        <LogrosView
          raiScore={raiScore}
          unlockedPatternsCount={unlockedPatternsCount}
          milestones={milestones}
          masteryNotes={masteryNotes}
          rankingPoints={rankingPoints}
          onAddMasteryNote={handleAddMasteryNote}
        />
      )}

      <CoachBubble />
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </AppShell>
  );
}
