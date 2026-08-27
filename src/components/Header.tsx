import { useState } from 'react';
import { Menu, Moon, Sun, User } from 'lucide-react';
import { cn } from '../utils';

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

export function Header({ onToggleSidebar, sidebarCollapsed }: HeaderProps) {
  const [darkMode, setDarkMode] = useState(true);

  return (
    <header
      className={cn(
        'sticky top-0 z-30',
        'bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900',
        'border-b border-slate-700/50',
        'flex h-14 items-center justify-between px-4',
      )}
    >
      {/* Left: Toggle + Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className={cn(
            'rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white',
            'transition-all duration-200',
            sidebarCollapsed && 'bg-slate-800 text-white',
          )}
        >
          <Menu className="h-4 w-4" />
        </button>
        <h1 className="text-sm font-medium text-slate-200">
          <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
            Физико-математический анализ сейсмостойкости
          </span>
        </h1>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-all duration-200"
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-all duration-200">
          <User className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
