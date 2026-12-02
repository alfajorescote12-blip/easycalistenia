import type { ReactNode } from 'react';
import type { TabId } from '../types';

interface AppShellProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  readinessPct: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  headerSubtitle?: string;
  children: ReactNode;
}

const NAV_ITEMS: { id: TabId; label: string; icon: string }[] = [
  { id: 'hoy', label: 'Hoy', icon: 'today' },
  { id: 'progreso', label: 'Progresión', icon: 'stairs' },
  { id: 'entrenar', label: 'Entrenar', icon: 'fitness_center' },
  { id: 'nutricion', label: 'Nutrición', icon: 'restaurant' },
  { id: 'educar', label: 'Educar', icon: 'school' },
  { id: 'comunidad', label: 'Comunidad', icon: 'groups' },
];

const HEADER_TITLES: Record<TabId, string> = {
  inicio: 'Inicio',
  hoy: 'Hoy',
  progreso: 'Progreso',
  entrenar: 'Entrenar',
  nutricion: 'Nutrición IA',
  educar: 'Educar',
  comunidad: 'Comunidad',
  logros: 'Logros y Maestría',
};

export function AppShell({
  activeTab,
  onSelectTab,
  readinessPct,
  soundEnabled,
  onToggleSound,
  headerSubtitle = 'Etapa Base - Sem 2',
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top Bar */}
      <header className="fixed top-0 inset-x-0 z-40 bg-surface/90 backdrop-blur-xl pt-safe border-b border-outline-variant/30">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Brand / Home Motivation Trigger */}
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('inicio')}
              title="Ver frase de motivación inicial"
              className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-secondary rounded-xl"
            >
              <span className="w-9 h-9 rounded-xl bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                  accessibility_new
                </span>
              </span>
              <span className="lg:hidden block">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                  {headerSubtitle}
                </span>
                <span className="block text-[18px] leading-tight font-bold text-on-surface font-display">
                  {HEADER_TITLES[activeTab]}
                </span>
              </span>
              <span className="hidden lg:block text-lg font-extrabold tracking-tight text-primary font-display whitespace-nowrap shrink-0">
                Easycalistenia
              </span>
            </button>
          </div>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-secondary rounded-md ${
                    isActive
                      ? 'text-secondary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-secondary rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Sound, Readiness & Athlete Mastery / Logros Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
              title={soundEnabled ? 'Sonidos activados' : 'Sonidos silenciados'}
              className="min-h-[38px] min-w-[38px] rounded-full bg-surface-container-lowest border border-outline-variant/40 flex items-center justify-center text-on-surface-variant hover:text-secondary transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px]">
                {soundEnabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>

            <div
              title="Energía y preparación actual"
              className="px-2.5 py-1 rounded-full bg-surface-container-lowest border border-outline-variant/40 flex items-center gap-1.5 shadow-xs"
            >
              <span className="material-symbols-outlined text-secondary text-[15px]">bolt</span>
              <span className="text-xs font-bold text-secondary tabular-nums whitespace-nowrap">
                {readinessPct}%
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab('logros')}
              aria-label="Ver Logros y Maestría"
              aria-current={activeTab === 'logros' ? 'page' : undefined}
              className={`min-h-[40px] px-2.5 lg:px-3.5 rounded-full flex items-center justify-center gap-1.5 transition-all duration-150 shadow-xs whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-secondary ${
                activeTab === 'logros'
                  ? 'bg-secondary text-on-secondary'
                  : 'bg-primary text-on-primary hover:opacity-90'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {activeTab === 'logros' ? 'trophy' : 'person'}
              </span>
              <span className="hidden sm:inline text-xs font-semibold">Logros</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-grow w-full max-w-6xl mx-auto px-4 sm:px-8 pt-20 lg:pt-24 pb-28 lg:pb-14">
        {children}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Navegación inferior"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 pb-safe bg-surface/95 backdrop-blur-xl border-t border-outline-variant/30"
      >
        <div className="flex justify-around items-center h-20 px-1 max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 w-14 h-16 rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-secondary ${
                  isActive
                    ? 'text-secondary font-bold bg-surface-container'
                    : 'text-on-surface-variant hover:text-on-surface font-medium'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[21px] ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-[10px] leading-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
