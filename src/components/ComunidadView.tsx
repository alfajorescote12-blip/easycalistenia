import { useEffect, useState } from 'react';
import type { Companion, EffortRoom, TechnicalPost } from '../types';
import { playTap } from '../utils/soundEffects';

interface ComunidadViewProps {
  rooms: EffortRoom[];
  posts: TechnicalPost[];
  companions: Companion[];
  onToggleJoinRoom: (roomId: string) => void;
  onToggleValidatePost: (postId: string) => void;
  onAddPostFeedback: (postId: string, text: string) => void;
  onSendCue: (companionId: string, cueText: string) => void;
}

type ComunidadTab = 'salas' | 'muro' | 'companeros';

const QUICK_CUES = [
  'Hombros abajo y lejos de orejas',
  'Baja lento contando 3 segundos',
  'Estira bien los brazos abajo',
  'Aprieta el abdomen sin arquear la espalda',
];

export function ComunidadView({
  rooms,
  posts,
  companions,
  onToggleJoinRoom,
  onToggleValidatePost,
  onAddPostFeedback,
  onSendCue,
}: ComunidadViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<ComunidadTab>('salas');
  const [liveRestTick, setLiveRestTick] = useState(120);
  const [openFeedbackPostId, setOpenFeedbackPostId] = useState<string | null>(null);
  const [feedbackDraft, setFeedbackDraft] = useState('');
  const [cueModalCompanion, setCueModalCompanion] = useState<Companion | null>(null);
  const [customCue, setCustomCue] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveRestTick((prev) => (prev <= 1 ? 180 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs text-on-surface-variant uppercase tracking-wider font-semibold">
            Entrenar en Equipo
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-on-surface font-display">
            Salas en Vivo
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-surface-container-lowest px-3.5 py-2 rounded-xl border border-surface-container-highest shadow-xs">
          <span className="w-2 h-2 rounded-full bg-secondary" />
          <span className="text-xs text-secondary font-bold tabular-nums whitespace-nowrap">
            142 Activos
          </span>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {(
          [
            { id: 'salas', label: 'Salas de Esfuerzo' },
            { id: 'muro', label: 'Muro Técnico' },
            { id: 'companeros', label: 'Compañeros' },
          ] as const
        ).map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playTap();
                setActiveSubTab(tab.id);
              }}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-surface-container-highest hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* View 1: Salas de Esfuerzo */}
      {activeSubTab === 'salas' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {rooms.map((room, index) => (
            <article
              key={room.id}
              className="bg-surface-container-lowest rounded-2xl p-6 flex flex-col justify-between gap-4 border border-surface-container-highest shadow-xs"
            >
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <span
                      className={`text-xs font-bold ${
                        index === 0 ? 'text-secondary' : 'text-on-surface-variant'
                      }`}
                    >
                      {room.block}
                    </span>
                    <h3 className="text-xl font-bold text-on-surface font-display mt-1">
                      {room.title}
                    </h3>
                  </div>
                  <div className="bg-surface-container-low px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border border-surface-container-highest shrink-0">
                    <span
                      className={`material-symbols-outlined text-[16px] ${
                        index === 0 || room.joined ? 'text-secondary' : 'text-on-surface-variant'
                      }`}
                    >
                      group
                    </span>
                    <span
                      className={`text-xs font-bold tabular-nums whitespace-nowrap ${
                        index === 0 || room.joined ? 'text-secondary' : 'text-on-surface-variant'
                      }`}
                    >
                      {room.participants} / {room.capacity} en sala
                    </span>
                  </div>
                </div>

                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {room.description}
                </p>

                {room.leaderName && (
                  <div className="flex flex-col gap-2.5 bg-surface-container-low rounded-xl p-4 border border-surface-container-highest">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-xs font-bold shrink-0">
                          {room.leaderInitials}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-on-surface">
                            {room.leaderName}
                          </span>
                          <span className="text-xs text-on-surface-variant tabular-nums">
                            {room.leaderStatus}
                          </span>
                        </div>
                      </div>
                      <span className="text-base font-bold text-secondary tabular-nums font-mono">
                        {liveRestTick}s
                      </span>
                    </div>
                    <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-secondary h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.round((liveRestTick / 180) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                {room.avatars && (
                  <div className="flex -space-x-2">
                    {room.avatars.map((letter, idx) => (
                      <div
                        key={letter}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 border-surface-container-lowest ${
                          idx === 0
                            ? 'bg-primary text-on-primary'
                            : idx === 1
                              ? 'bg-secondary text-on-secondary'
                              : 'bg-surface-container-highest text-on-surface'
                        }`}
                      >
                        {letter}
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onToggleJoinRoom(room.id)}
                  className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                    room.joined
                      ? 'bg-primary text-on-primary'
                      : index === 0
                        ? 'bg-secondary text-on-secondary hover:opacity-90 shadow-xs'
                        : 'w-full bg-surface-container-low text-on-surface border border-surface-container-highest hover:bg-surface-container-high'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {room.joined ? 'logout' : index === 0 ? 'play_arrow' : 'add'}
                  </span>
                  <span>
                    {room.joined
                      ? 'En Sala Síncrona (Salir)'
                      : index === 0
                        ? 'Entrar a la Sala'
                        : 'Unirse al Esfuerzo Sincronizado'}
                  </span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* View 2: Muro Técnico */}
      {activeSubTab === 'muro' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {posts.map((post) => {
            const feedbackOpen = openFeedbackPostId === post.id;
            return (
              <article
                key={post.id}
                className="lg:col-span-8 bg-surface-container-lowest rounded-2xl p-6 flex flex-col gap-4 border border-surface-container-highest shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-sm font-bold shrink-0">
                      {post.initials}
                    </div>
                    <div>
                      <span className="text-sm font-bold text-on-surface block">
                        {post.author}
                      </span>
                      <span className="text-xs text-on-surface-variant block">
                        {post.verifiedTime}
                      </span>
                    </div>
                  </div>
                  <span className="bg-secondary/10 text-secondary border border-secondary/20 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap">
                    {post.badge}
                  </span>
                </div>

                {/* Biomechanical Evidence Image */}
                <div className="w-full h-64 sm:h-72 rounded-xl relative overflow-hidden border border-surface-container-highest bg-surface-container-low">
                  <img
                    src={post.imageUrl}
                    alt={`Evidencia biomecánica de ${post.author}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end p-4">
                    <div className="flex flex-wrap gap-2">
                      {post.metrics.map((metric) => (
                        <span
                          key={metric}
                          className="bg-surface-container-lowest/95 px-3 py-1 rounded-lg text-xs font-semibold text-on-surface tabular-nums"
                        >
                          {metric}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-on-surface leading-relaxed">
                  {post.caption}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-surface-container-high">
                  <button
                    type="button"
                    onClick={() => onToggleValidatePost(post.id)}
                    className={`min-h-[42px] px-3 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold transition-colors ${
                      post.validatedByMe
                        ? 'bg-secondary/10 text-secondary'
                        : 'text-on-surface-variant hover:text-secondary hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                      verified
                    </span>
                    <span className="tabular-nums">
                      {post.validatedByMe ? 'Técnica Validada' : 'Validar Técnica'} (
                      {post.validationsCount})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpenFeedbackPostId(feedbackOpen ? null : post.id)}
                    className="min-h-[42px] px-3 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold text-on-surface-variant hover:text-secondary hover:bg-surface-container-low transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">chat_bubble</span>
                    <span className="tabular-nums">Feedback ({post.feedbacks.length})</span>
                  </button>
                </div>

                {feedbackOpen && (
                  <div className="flex flex-col gap-3 pt-2 border-t border-surface-container">
                    <div className="flex flex-col gap-2">
                      {post.feedbacks.map((fb) => (
                        <div
                          key={fb.id}
                          className="bg-surface-container-low rounded-xl p-3 text-xs flex flex-col gap-1"
                        >
                          <div className="flex justify-between font-bold text-on-surface">
                            <span>{fb.author}</span>
                            <span className="text-on-surface-variant font-normal">
                              {fb.timeAgo}
                            </span>
                          </div>
                          <p className="text-on-surface-variant leading-relaxed">{fb.text}</p>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!feedbackDraft.trim()) return;
                        onAddPostFeedback(post.id, feedbackDraft.trim());
                        setFeedbackDraft('');
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={feedbackDraft}
                        onChange={(e) => setFeedbackDraft(e.target.value)}
                        placeholder="Añadir observación biomecánica..."
                        className="flex-1 min-h-[42px] rounded-xl bg-surface-container-low border border-outline-variant/40 px-3.5 text-sm text-on-surface focus:outline-2 focus:outline-secondary"
                      />
                      <button
                        type="submit"
                        className="min-h-[42px] px-4 rounded-xl bg-primary text-on-primary text-xs font-bold whitespace-nowrap"
                      >
                        Enviar
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}

          <aside className="lg:col-span-4 bg-surface-container-lowest rounded-2xl p-6 border border-surface-container-highest shadow-xs flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary">
              Cómo Ayudarnos
            </span>
            <h3 className="text-lg font-bold text-on-surface font-display">
              Apoyo Real y Sin Presión
            </h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Entre compañeros revisamos la postura, cuidamos que no haya impulsos bruscos y
              celebramos cada avance con buena técnica.
            </p>
          </aside>
        </div>
      )}

      {/* View 3: Compañeros */}
      {activeSubTab === 'companeros' && (
        <section className="bg-surface-container-lowest rounded-2xl p-6 flex flex-col gap-4 border border-surface-container-highest shadow-xs max-w-3xl">
          <div>
            <h3 className="text-xl font-bold text-on-surface font-display">
              Compañeros con tu mismo objetivo
            </h3>
            <p className="text-sm text-on-surface-variant mt-1">
              Personas que están entrenando la misma rutina que tú para animarse mutuamente.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {companions.map((comp) => (
              <div
                key={comp.id}
                className="bg-surface-container-low p-4 rounded-xl flex flex-wrap items-center justify-between gap-3 border border-surface-container-highest"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                      comp.accentBg === 'primary'
                        ? 'bg-primary text-on-primary'
                        : 'bg-secondary text-on-secondary'
                    }`}
                  >
                    {comp.initials}
                  </div>
                  <div>
                    <span className="text-sm font-bold text-on-surface block">{comp.name}</span>
                    <span className="text-xs text-on-surface-variant block">{comp.status}</span>
                    {comp.lastCueSent && (
                      <span className="text-[11px] text-secondary font-semibold block mt-0.5">
                        Consejo enviado: “{comp.lastCueSent}”
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCustomCue('');
                    setCueModalCompanion(comp);
                  }}
                  className="min-h-[40px] px-4 py-2 bg-surface-container-lowest border border-surface-container-highest text-secondary rounded-xl text-xs font-bold hover:bg-surface-container-high transition-colors shadow-xs whitespace-nowrap"
                >
                  Enviar Consejo
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Cue Modal */}
      {cueModalCompanion && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cue-modal-title"
          className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-center justify-center p-5"
        >
          <div className="bg-surface-container-lowest rounded-2xl p-6 w-full max-w-md flex flex-col gap-4 border border-outline-variant/40 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="cue-modal-title" className="text-lg font-bold text-on-surface font-display">
                Enviar Consejo de Postura a {cueModalCompanion.name}
              </h3>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setCueModalCompanion(null)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {QUICK_CUES.map((cue) => (
                <button
                  key={cue}
                  type="button"
                  onClick={() => {
                    onSendCue(cueModalCompanion.id, cue);
                    setCueModalCompanion(null);
                  }}
                  className="w-full text-left px-4 py-3 rounded-xl bg-surface-container-low hover:bg-secondary/10 hover:text-secondary text-sm font-semibold text-on-surface border border-outline-variant/25 transition-colors"
                >
                  {cue}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customCue.trim()) return;
                onSendCue(cueModalCompanion.id, customCue.trim());
                setCueModalCompanion(null);
              }}
              className="flex gap-2 pt-1"
            >
              <input
                type="text"
                value={customCue}
                onChange={(e) => setCustomCue(e.target.value)}
                placeholder="Escribe un consejo o ánimo..."
                className="flex-1 min-h-[42px] rounded-xl bg-surface-container-low border border-outline-variant/40 px-3.5 text-sm text-on-surface"
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-xl bg-primary text-on-primary text-xs font-bold"
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
