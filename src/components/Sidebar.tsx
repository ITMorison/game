import { NAV_ITEMS, ICON_MAP } from '../navigation';
import { cn } from '../utils';

interface SidebarProps {
  currentBlock: number;
  onNavigate: (id: number) => void;
  collapsed: boolean;
}

export function Sidebar({ currentBlock, onNavigate, collapsed }: SidebarProps) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen',
        'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800',
        'border-r border-slate-700/50',
        'flex flex-col overflow-y-auto',
        'transition-all duration-300',
        collapsed ? 'w-16' : 'w-64',
      )}
    >
      {/* Header */}
      <div className="border-b border-slate-700/50 p-3">
        <div className="flex items-center justify-center">
          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
            <div className="absolute inset-0 rounded-lg bg-cyan-500/30 blur-sm" />
            <div className="relative z-10 text-lg font-bold text-cyan-400">S</div>
            <div className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-violet-500 text-[8px] font-bold text-white">
              4.0
            </div>
          </div>
          {!collapsed && <span className="ml-2 font-bold text-white">SEISMOSCAN</span>}
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = ICON_MAP[item.icon];
          const isActive = currentBlock === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                'relative flex w-full items-center gap-3 px-3 py-2.5 text-left',
                'transition-all duration-200',
                isActive
                  ? 'bg-cyan-500/10 text-cyan-300 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-cyan-400'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200',
              )}
            >
              <Icon
                className={cn(
                  'h-5 w-5 shrink-0',
                  isActive ? 'text-cyan-400' : 'text-slate-500',
                )}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              {!collapsed && (
                <>
                  <span className="flex-1 text-sm font-medium">{item.label}</span>
                  <span className="text-xs text-slate-600">{item.blockNumber}</span>
                </>
              )}
              {!collapsed && isActive && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1 h-6 rounded-full bg-cyan-400" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-700/50 p-3">
        <div className="text-center text-xs text-slate-500">
          {collapsed ? 'v4.0' : 'SEISMOSCAN 4.0 • Физико-математический анализ'}
        </div>
      </div>
    </aside>
  );
}
