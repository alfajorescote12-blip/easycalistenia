import { useEffect, useRef, useState } from 'react';
import { playCoachMessage, playTap } from '../utils/soundEffects';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const QUICK_PROMPTS = [
  '¿Cómo hacer una regresión si me cuesta la dominada?',
  'Progresión segura para Flexión Pseudo-Planche',
  '¿Qué merienda dar a un niño antes de entrenar?',
  '¿Cómo regular mi esfuerzo si dormí poco?',
];

export function CoachBubble() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: '¡Hola! Soy tu Coach IA de Easycalistenia. Pregúntame sobre regresiones y progresiones de los ejercicios matriz (Empuje, Tirón, Sentadilla, Fondo, Core), esfuerzo físico, entrenamiento con niños o alimentación.',
    },
  ]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, isLoading]);

  const sendMessage = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;

    playCoachMessage(false);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory
            .filter((m) => m.id !== 'welcome' && !m.isError)
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'No se pudo obtener respuesta del Coach IA.');
      }

      playCoachMessage(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `coach-${Date.now()}`,
          role: 'assistant',
          text: payload.reply,
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Error al conectar con el Coach IA.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: msg,
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Chat Drawer / Panel */}
      {open && (
        <section
          role="dialog"
          aria-label="Chat con Coach IA Easycalistenia"
          className="fixed right-3 sm:right-6 bottom-24 lg:bottom-24 z-50 w-[calc(100vw-1.5rem)] sm:w-[400px] max-h-[72vh] bg-surface-container-lowest rounded-3xl border border-outline-variant/40 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-primary text-on-primary flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                  psychology
                </span>
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold font-display truncate">
                  Coach IA Easycalistenia
                </h3>
                <p className="text-[11px] text-secondary-fixed-dim truncate">
                  Progresiones · Regresiones · Nutrición
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                title="Reiniciar conversación"
                aria-label="Reiniciar conversación"
                onClick={() => {
                  playTap();
                  setMessages((prev) => [prev[0]]);
                }}
                className="w-9 h-9 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">refresh</span>
              </button>
              <button
                type="button"
                aria-label="Cerrar Coach IA"
                onClick={() => {
                  playTap();
                  setOpen(false);
                }}
                className="w-9 h-9 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-surface"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-primary text-on-primary rounded-br-sm'
                      : msg.isError
                        ? 'bg-error-container text-on-error-container border border-error/30 rounded-bl-sm'
                        : 'bg-surface-container-lowest text-on-surface border border-outline-variant/30 rounded-bl-sm shadow-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-on-surface-variant flex items-center gap-2 shadow-xs">
                  <span className="material-symbols-outlined text-[16px] text-secondary animate-spin">
                    progress_activity
                  </span>
                  <span>Preparando una respuesta clara...</span>
                </div>
              </div>
            )}

            {messages.length <= 2 && !isLoading && (
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Consultas rápidas
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="text-left text-xs font-semibold px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface hover:border-secondary hover:text-secondary transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="p-3 bg-surface-container-lowest border-t border-outline-variant/30 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre ejercicios o comida..."
              className="flex-1 min-h-[42px] rounded-xl bg-surface-container-low border border-outline-variant/40 px-3.5 text-sm text-on-surface focus:outline-2 focus:outline-secondary"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Enviar consulta al Coach IA"
              className="min-h-[42px] min-w-[42px] px-3 rounded-xl bg-secondary text-on-secondary flex items-center justify-center hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <span className="material-symbols-outlined text-[20px]">send</span>
            </button>
          </form>
        </section>
      )}

      {/* Floating Bottom-Right Bubble Trigger */}
      <button
        type="button"
        onClick={() => {
          playTap();
          setOpen((v) => !v);
        }}
        aria-label={open ? 'Cerrar Coach IA' : 'Consultar al Coach IA'}
        className={`fixed right-4 sm:right-6 bottom-24 lg:bottom-6 z-40 min-h-[54px] px-4 rounded-full flex items-center gap-2 shadow-xl transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-secondary ${
          open
            ? 'bg-primary text-on-primary'
            : 'bg-secondary text-on-secondary hover:opacity-95'
        }`}
      >
        <span className="material-symbols-outlined material-symbols-filled text-[24px]">
          {open ? 'close' : 'support_agent'}
        </span>
        <span className="text-sm font-bold whitespace-nowrap">
          {open ? 'Cerrar' : 'Coach IA'}
        </span>
      </button>
    </>
  );
}
