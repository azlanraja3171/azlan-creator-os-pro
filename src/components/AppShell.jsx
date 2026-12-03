import React from 'react';
import {
  Home, Sparkles, Clapperboard, Languages, Radio, SlidersHorizontal,
  Search, Sun, Moon, Zap, ShieldCheck, PanelLeftClose, PanelLeftOpen,
  Settings, BookOpen, RefreshCw
} from 'lucide-react';

const SIDEBAR_NAV = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'media', label: 'Edit Studio', icon: Clapperboard },
  { id: 'create', label: 'Create & AI', icon: Sparkles },
  { id: 'translate', label: 'Urdu & Fonts', icon: Languages },
  { id: 'live', label: 'Live Desk', icon: Radio },
  { id: 'hub', label: 'Hub & Tools', icon: SlidersHorizontal }
];

const MOBILE_NAV = [
  { id: 'home', short: 'Home', icon: Home },
  { id: 'media', short: 'Edit', icon: Clapperboard },
  { id: 'live', short: 'Live', icon: Radio },
  { id: 'hub', short: 'Hub', icon: SlidersHorizontal },
  { id: 'settings', short: 'Settings', icon: Settings }
];

export default function AppShell({
  appName, activeSpace, onSelectSpace, simpleMode, setSimpleMode,
  darkMode, setDarkMode, aiStatus, onOpenPalette, onOpenGuide,
  collapsed, setCollapsed, updateStatus, updateInfo, children
}) {
  const isHomeFamily = activeSpace === 'home' || activeSpace === 'create' || activeSpace === 'translate';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-app text-ink transition-colors duration-200">
      <aside className={`hidden md:flex flex-col border-r border-line bg-card transition-all duration-200 ${collapsed ? 'w-20' : 'w-64'}`}>
        <div className="flex items-center justify-between px-4 py-4 border-b border-line">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 font-black text-slate-950 shadow-lg">
              Z
            </div>
            {!collapsed && (
              <div className="truncate">
                <div className="text-sm font-extrabold tracking-tight text-ink truncate">{appName}</div>
                <div className="text-[11px] text-muted">{simpleMode ? 'Simple Mode' : 'Pro Studio'}</div>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-ink"
            title="Collapse or expand sidebar"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {SIDEBAR_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeSpace === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectSpace(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
                    : 'text-muted hover:bg-elevated hover:text-ink'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-line space-y-1">
            <button
              onClick={onOpenGuide}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-emerald-500 hover:bg-emerald-500/10 transition"
            >
              <BookOpen className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="truncate">Picture Guide</span>}
            </button>
            <button
              onClick={() => onSelectSpace('settings')}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                activeSpace === 'settings'
                  ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
                  : 'text-muted hover:bg-elevated hover:text-ink'
              }`}
            >
              <Settings className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="truncate">Settings &amp; Updates</span>}
            </button>
          </div>
        </nav>

        <div className="p-3 border-t border-line">
          <button
            onClick={() => onSelectSpace('hub')}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold bg-emerald-500/15 text-emerald-500 transition hover:bg-emerald-500/20"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">{aiStatus?.label || 'Studio Ready'}</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 pb-28 md:pb-0">
        <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
            <div className="flex items-center gap-2 md:hidden min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-violet-500 text-sm font-black text-slate-950">
                Z
              </div>
              <span className="font-extrabold text-sm text-ink truncate max-w-[125px]">{appName}</span>
            </div>

            <button
              onClick={onOpenPalette}
              className="hidden sm:flex items-center gap-2 rounded-xl border border-line bg-elevated px-3.5 py-1.5 text-xs font-medium text-muted hover:text-ink transition"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search any tool...</span>
              <kbd className="ml-2 rounded bg-card border border-line px-1.5 py-0.5 text-[10px] text-muted">⌘K</kbd>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
              {updateStatus === 'available' && (
                <button
                  onClick={() => onSelectSpace('settings')}
                  className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-extrabold bg-amber-400 text-slate-950 animate-pulse"
                >
                  <RefreshCw className="h-3 w-3" /> Update
                </button>
              )}

              <button
                onClick={onOpenGuide}
                className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/25 transition"
                title="Open Offline Picture Guide"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Guide</span>
              </button>

              <button
                onClick={() => setSimpleMode(!simpleMode)}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold transition border ${
                  simpleMode
                    ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                    : 'bg-violet-500/15 text-violet-400 border-violet-500/30'
                }`}
                title="Switch between Simple Mode and Pro Studio Mode"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>{simpleMode ? 'Simple' : 'Pro'}</span>
              </button>

              <button
                onClick={() => setDarkMode(!darkMode)}
                className="rounded-xl p-2 border border-line bg-elevated text-muted hover:text-ink transition"
                title="Switch Light or Dark Theme"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="md:hidden flex items-center gap-1.5 px-3 pb-2 overflow-x-auto">
            {[
              { id: 'home', label: 'Dashboard' },
              { id: 'create', label: 'Create & Hooks' },
              { id: 'translate', label: 'Urdu & Fonts' },
              { id: 'media', label: 'Pro Editor' },
              { id: 'live', label: 'Live Desk' }
            ].map((pill) => (
              <button
                key={pill.id}
                onClick={() => onSelectSpace(pill.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  activeSpace === pill.id
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-elevated text-muted border border-line'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </header>

        {updateStatus === 'available' && updateInfo && (
          <div className="mx-3 sm:mx-6 mt-3 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-sky-500/20 border border-amber-400/50 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-extrabold text-amber-400 text-xs">New Zentra Studio Update Live ({updateInfo.tag})</div>
              <div className="text-xs text-ink opacity-90 truncate max-w-xl">{updateInfo.notes}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {updateInfo.apkUrl && (
                <a href={updateInfo.apkUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs">
                  Update Android
                </a>
              )}
              {updateInfo.exeUrl && (
                <a href={updateInfo.exeUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-sky-400 text-slate-950 font-extrabold text-xs">
                  Update Windows
                </a>
              )}
            </div>
          </div>
        )}

        <main className="flex-1 p-3.5 sm:p-5 md:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-line bg-card/95 backdrop-blur-xl px-1 pt-1.5 pb-[max(env(safe-area-inset-bottom,0px),10px)] shadow-[0_-6px_24px_rgba(0,0,0,0.35)]">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.id === 'home' ? isHomeFamily : activeSpace === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectSpace(item.id)}
              className={`flex flex-col items-center justify-center py-2 mx-0.5 rounded-xl gap-1 text-[11px] font-extrabold transition ${
                active ? 'bg-sky-500/15 text-sky-400' : 'text-muted'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'scale-110' : ''}`} />
              <span className="truncate max-w-full">{item.short}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
