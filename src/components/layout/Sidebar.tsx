import {
    Calendar, CalendarClock, Users, BarChart3,
    Trophy, Clipboard, ClipboardList, Settings,
} from 'lucide-react';

export type TabId =
    | 'attendance' | 'teams' | 'schedule' | 'planner'
    | 'matches' | 'exercises' | 'players' | 'stats' | 'settings';

const NAV_ITEMS: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: 'attendance', label: 'Présence',   icon: Calendar },
    { id: 'teams',      label: 'Équipes',    icon: Users },
    { id: 'schedule',   label: 'Planning',   icon: CalendarClock },
    { id: 'planner',    label: 'Programme',  icon: ClipboardList },
    { id: 'matches',    label: 'Matchs',     icon: Trophy },
    { id: 'exercises',  label: 'Exercices',  icon: Clipboard },
    { id: 'players',    label: 'Joueurs',    icon: Users },
    { id: 'stats',      label: 'Stats',      icon: BarChart3 },
    { id: 'settings',   label: 'Réglages',   icon: Settings },
];

interface SidebarProps {
    activeTab: TabId;
    onTabChange: (tab: TabId) => void;
    isOpen: boolean;
    onClose: () => void;
}

export function Sidebar({ activeTab, onTabChange, isOpen, onClose }: SidebarProps) {
    return (
        <>
            {/* ---- Overlay mobile ---- */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            {/* ---- Sidebar ---- */}
            <aside
                className={[
                    'fixed inset-y-0 left-0 z-50 w-[220px] flex flex-col',
                    'transition-transform duration-300 ease-in-out',
                    isOpen ? 'translate-x-0' : '-translate-x-full',
                ].join(' ')}
                style={{ background: '#1e293b' }}
            >
                {/* ---- Navigation ---- */}
                <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-0.5">
                    {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                        const isActive = activeTab === id;
                        return (
                            <button
                                key={id}
                                onClick={() => { onTabChange(id); onClose(); }}
                                className={[
                                    'w-full flex items-center gap-3 px-4 py-2.5 rounded-lg',
                                    'text-sm font-medium transition-all duration-150 text-left',
                                    isActive
                                        ? 'bg-orange-600 text-white'
                                        : 'text-slate-400 hover:text-white hover:bg-white/10',
                                ].join(' ')}
                            >
                                <Icon className="size-4 shrink-0" />
                                {label}
                            </button>
                        );
                    })}
                </nav>

                {/* ---- Footer : logo + nom du club ---- */}
                <div
                    className="px-4 py-4 flex items-center gap-3"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
                >
                    <img
                        src="/logoracing.png"
                        alt="Logo"
                        className="w-8 h-8 object-contain rounded shrink-0"
                    />
                    <div className="min-w-0">
                        <p className="text-[11px] font-bold text-white uppercase tracking-wider leading-tight">
                            Racing Club
                        </p>
                        <p className="text-[11px] text-slate-400 leading-tight">
                            Lausanne
                        </p>
                    </div>
                </div>
            </aside>
        </>
    );
}
