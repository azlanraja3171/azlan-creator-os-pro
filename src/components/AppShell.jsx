import React from 'react';
import {
  Home, Sparkles, Clapperboard, Languages, Radio, SlidersHorizontal,
  Search, Sun, Moon, Zap, ShieldCheck, PanelLeftClose, PanelLeftOpen,
  Settings, BookOpen
} from 'lucide-react';

const NAV = [
  { id: 'home', label: 'Home', short: 'Home', icon: Home },
  { id: 'create', label: 'Create & AI', short: 'Create', icon: Sparkles },
  { id: 'media', label: 'Media Studio', short: 'Media', icon: Clapperboard },
  { id: 'translate', label: 'Translate & Fonts', short: 'Urdu', icon: Languages },
  { id: 'live', label: 'LIVE Cockpit', short: 'LIVE', icon: Radio },
  { id: 'hub', label: 'Connect & Hub', short: 'Apps', icon: SlidersHorizontal }
];

export default function AppShell({
  appName, activeSpace, onSelectSpace, simpleMode, setSimpleMode,
  darkMode, setDarkMode, aiStatus, onOpenPalette, onOpenGuide,
  collapsed, setCollapsed, children
}) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-app text-ink transition-colors duration-200">
      {/* Desktop / Tablet Collapsible Sidebar */}
      <aside className={`hidden md:flex flex-col border-r border-line bg-card transition-all duration-200 ${collapsed ? 'w-20' : 'w-64'}`}>
        <div className="flex items-center justify-between px-4 py-4 border-b border-line">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 font-extrabold text-white shadow-lg">
              AZ
            </div>
            {!collapsed && (
              <div className="truncate">
                <div className="text-sm font-extrabold tracking-tight text-ink truncate">{appName}</div>
                <div className="text-[11px] text-muted">v3.6 Simple Creator OS</div>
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
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = activeSpace === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectSpace(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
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
              {!collapsed && <span className="truncate">Step-by-Step Guide</span>}
            </button>
            <button
              onClick={() => onSelectSpace('settings')}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                activeSpace === 'settings'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                  : 'text-muted hover:bg-elevated hover:text-ink'
              }`}
            >
              <Settings className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="truncate">Settings &amp; Downloads</span>}
            </button>
          </div>
        </nav>

        <div className="p-3 border-t border-line">
          <button
            onClick={() => onSelectSpace('hub')}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold bg-emerald-500/15 text-emerald-500 transition hover:bg-emerald-500/20"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">{aiStatus.label}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-line bg-card/90 px-3 sm:px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-2 md:hidden min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-emerald-500 text-xs font-extrabold text-white">
              AZ
            </div>
            <span className="font-extrabold text-sm text-ink truncate max-w-[115px]">{appName}</span>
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
            <button
              onClick={onOpenGuide}
              className="flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/25 transition"
              title="Open Plain-English Step-by-Step Guide"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Guide</span>
            </button>

            <button
              onClick={() => setSimpleMode(!simpleMode)}
              className={`flex items-center gap-1 rounded-full px-2.5 sm:px-3 py-1.5 text-xs font-bold transition border ${
                simpleMode
                  ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                  : 'bg-indigo-500/15 text-indigo-500 border-indigo-500/30'
              }`}
              title="Switch between Simple Mode (Easy) and Full Pro Mode"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>{simpleMode ? 'Simple' : 'Pro'}</span>
            </button>

            <button
              onClick={() => onSelectSpace('settings')}
              className={`rounded-xl p-2 border transition ${
                activeSpace === 'settings'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-line bg-elevated text-muted hover:text-ink'
              }`}
              title="Open Settings & Downloads"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="hidden sm:inline-flex rounded-xl p-2 border border-line bg-elevated text-muted hover:text-ink transition"
              title="Switch Light or Dark Theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Floating Safe-Area Bottom Dock */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-6 border-t border-line bg-card/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom,0px)]">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = activeSpace === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectSpace(item.id)}
              className={`flex flex-col items-center justify-center py-2.5 gap-1 text-[10px] font-bold transition ${
                active ? 'text-indigo-500' : 'text-muted'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'scale-110' : ''}`} />
              <span className="truncate max-w-full px-1">{item.short}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
