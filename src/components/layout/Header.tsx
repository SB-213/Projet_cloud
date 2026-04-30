import { Menu, Sun, Moon } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface HeaderProps {
    isDark: boolean;
    onToggleDark: () => void;
    onMenuOpen: () => void;
}

export function Header({ isDark, onToggleDark, onMenuOpen }: HeaderProps) {
    const today = format(new Date(), 'EEEE d MMMM yyyy', { locale: fr });

    return (
        <header className="h-14 shrink-0 flex items-center justify-between px-4 md:px-6 bg-background border-b border-border">

            {/* ---- Gauche : burger (mobile) + logo + nom du club ---- */}
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuOpen}
                    className="p-1.5 rounded-lg hover:bg-muted text-foreground transition-colors"
                    aria-label="Ouvrir le menu"
                >
                    <Menu className="size-5" />
                </button>

                <img
                    src="/logoracing.png"
                    alt="Logo Racing Club Lausanne"
                    className="w-8 h-8 object-contain"
                />

                <span className="hidden sm:block font-bold text-orange-600 uppercase text-sm tracking-wide">
                    Racing Club Lausanne
                </span>
            </div>

            {/* ---- Droite : date + toggle dark/light ---- */}
            <div className="flex items-center gap-4">
                <span className="hidden md:block text-sm text-muted-foreground capitalize">
                    {today}
                </span>

                <button
                    onClick={onToggleDark}
                    className="p-2 rounded-lg hover:bg-muted text-foreground transition-colors"
                    aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
                    title={isDark ? 'Mode clair' : 'Mode sombre'}
                >
                    {isDark
                        ? <Sun className="size-4 text-amber-400" />
                        : <Moon className="size-4" />
                    }
                </button>
            </div>
        </header>
    );
}
