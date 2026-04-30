import { useState, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import {
    Trophy, CalendarIcon, Clock, MapPin, Trash2, Plus,
    Users, Copy, Minus, Ban, Undo2,
    Activity, FileSpreadsheet, ChevronUp, Send
} from 'lucide-react';
import { Match, Player } from '../../types';
import { format, parseISO, isBefore, parse } from 'date-fns';
import { fr } from 'date-fns/locale';
import { POSITION_ORDER, POSITION_CONFIG } from '../../constants';

interface MatchManagementProps {
    matches: Match[];
    players: Player[];
    onAddMatch: (match: Omit<Match, 'id'>) => void;
    onAddMatches: (matches: Match[]) => void;
    onDeleteMatch: (id: string) => void;
    onUpdateMatch: (id: string, updates: Partial<Match>) => void;
    onCancelMatch: (id: string) => void;
}

type Mode = 'CONVOCATION' | 'SCORE' | null;

// --- SOUS-COMPOSANT : PANNEAU CONVOCATION ---

interface ConvocationPanelProps {
    match: Match;
    selectedMatch: Match | undefined;
    players: Player[];
    rdvTime: string;
    rdvLocation: string;
    onRdvTimeChange: (val: string) => void;
    onRdvLocationChange: (val: string) => void;
    updateRdvDetails: () => void;
    togglePlayerConvocation: (playerId: string) => void;
    whatsappMessage: string;
    copyToClipboard: () => void;
    onClose: () => void;
    isHistory?: boolean;
}

function ConvocationPanel({
    match,
    selectedMatch,
    players,
    rdvTime,
    rdvLocation,
    onRdvTimeChange,
    onRdvLocationChange,
    updateRdvDetails,
    togglePlayerConvocation,
    whatsappMessage,
    copyToClipboard,
    onClose,
    isHistory = false,
}: ConvocationPanelProps) {
    const convoquedCount = selectedMatch?.convokedPlayers?.length || 0;

    return (
        <div className="border-t border-orange-100 bg-orange-50/30 p-4 md:p-6 animate-in slide-in-from-top-4 duration-300">
            <div className="flex flex-col lg:flex-row gap-6">
                {/* Liste Joueurs */}
                <div className="flex-1 space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-slate-700 flex items-center gap-2"><Users className="size-5"/> Sélectionner l'équipe</h3>
                        {isHistory ? (
                            <span className="text-sm font-medium text-orange-600 border border-orange-200 bg-card px-3 py-1 rounded-full shadow-sm">
                                {convoquedCount} / {players.length}
                            </span>
                        ) : (
                            <Badge className="bg-card text-orange-600 border border-orange-200 shadow-sm text-sm px-3 py-1">
                                {convoquedCount} / {players.length}
                            </Badge>
                        )}
                    </div>

                    <div className="grid gap-4">
                        {POSITION_ORDER.map(position => {
                            const playersInPos = players.filter(p => p.position === position).sort((a,b) => a.number - b.number);
                            if (playersInPos.length === 0) return null;
                            const config = POSITION_CONFIG[position];
                            const Icon = config.icon;

                            return (
                                <div key={position} className="bg-card rounded-xl p-3 border border-border shadow-sm">
                                    <div className="flex items-center gap-2 mb-3 px-1">
                                        <Icon className={`size-4 ${config.color}`} />
                                        <span className="text-xs font-bold text-muted-foreground uppercase">{position}s</span>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                                        {playersInPos.map(player => {
                                            const isSelected = (selectedMatch?.convokedPlayers || []).includes(player.id);
                                            return (
                                                <div
                                                    key={player.id}
                                                    onClick={() => togglePlayerConvocation(player.id)}
                                                    className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer select-none transition-all ${isSelected ? 'bg-orange-50 border-orange-400 shadow-sm' : 'bg-muted border-transparent hover:bg-card hover:border-border'}`}
                                                >
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${isSelected ? 'bg-orange-500 text-white' : 'bg-card text-muted-foreground shadow-sm'}`}>{player.number}</div>
                                                    <div className={`text-sm font-medium truncate ${isSelected ? 'text-orange-900' : 'text-muted-foreground'}`}>{player.name}</div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="w-full lg:w-[320px] space-y-4">
                    <div className="bg-card p-4 rounded-xl border border-border shadow-sm space-y-4">
                        <h3 className="font-bold text-sm text-slate-700 uppercase flex items-center gap-2"><Clock className="size-4"/> Organisation</h3>
                        <div className="grid gap-3">
                            <div className="space-y-1">
                                <Label className="text-xs">Heure RDV</Label>
                                <Input type="time" value={rdvTime} onChange={e=>{onRdvTimeChange(e.target.value);updateRdvDetails()}} className="h-9"/>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Lieu RDV</Label>
                                <Input placeholder="Parking..." value={rdvLocation} onChange={e=>{onRdvLocationChange(e.target.value);updateRdvDetails()}} className="h-9"/>
                            </div>
                        </div>
                    </div>

                    <div className="bg-card p-4 rounded-xl border border-border shadow-sm flex flex-col gap-3">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-sm text-slate-700 uppercase flex items-center gap-2"><Send className="size-4 text-green-600"/> WhatsApp</h3>
                            <Button size="sm" variant="ghost" onClick={copyToClipboard} className="h-7 text-xs text-green-700 hover:bg-green-50"><Copy className="size-3 mr-1"/> Copier</Button>
                        </div>
                        <div className="bg-[#E5DDD5] p-2 rounded-lg text-xs border border-slate-300">
                            <div className="bg-white p-2 rounded shadow-sm text-[#111b21] max-h-[150px] overflow-y-auto whitespace-pre-wrap">
                                {whatsappMessage}
                            </div>
                        </div>
                    </div>

                    <Button onClick={onClose} variant="outline" className="w-full border-border text-muted-foreground hover:bg-muted">
                        <ChevronUp className="mr-2 size-4"/> Replier la zone
                    </Button>
                </div>
            </div>
        </div>
    );
}

// --- SOUS-COMPOSANT : PANNEAU SCORE ---

interface ScorePanelProps {
    players: Player[];
    selectedMatch: Match | undefined;
    tempScoreTeam: string;
    tempScoreOpponent: string;
    tempScorers: string[];
    onScoreChange: (team: 'team' | 'opponent', value: string) => void;
    updatePlayerGoals: (playerId: string, delta: number) => void;
    saveScore: () => void;
}

function ScorePanel({
    players,
    selectedMatch,
    tempScoreTeam,
    tempScoreOpponent,
    tempScorers,
    onScoreChange,
    updatePlayerGoals,
    saveScore,
}: ScorePanelProps) {
    return (
        <div className="border-t border-green-100 bg-green-50/30 p-6 animate-in slide-in-from-top-4 duration-300">
            <div className="max-w-3xl mx-auto space-y-6">
                <div className="flex items-center justify-center gap-6">
                    <div className="text-center">
                        <span className="text-xs font-bold text-muted-foreground uppercase">Nous</span>
                        <Input type="number" className="text-center text-4xl font-black h-16 w-24 mx-auto rounded-xl border-border" value={tempScoreTeam} onChange={e=>onScoreChange('team',e.target.value)}/>
                    </div>
                    <span className="text-3xl font-black text-slate-300">-</span>
                    <div className="text-center">
                        <span className="text-xs font-bold text-muted-foreground uppercase">Eux</span>
                        <Input type="number" className="text-center text-4xl font-black h-16 w-24 mx-auto rounded-xl border-border" value={tempScoreOpponent} onChange={e=>onScoreChange('opponent',e.target.value)}/>
                    </div>
                </div>

                <div className="bg-card rounded-xl border border-border p-4">
                    <h3 className="font-bold text-sm mb-4">Buteurs</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-[250px] overflow-y-auto pr-2">
                        {players.sort((a,b)=>a.number-b.number).map(p=>{
                            const wasConvoked = selectedMatch?.convokedPlayers?.length ? selectedMatch.convokedPlayers.includes(p.id) : true;
                            if(!wasConvoked) return null;
                            const goals = tempScorers.filter(id=>id===p.id).length;
                            return (
                                <div key={p.id} className={`flex justify-between items-center p-2 rounded-lg border ${goals>0?'bg-green-50 border-green-300':'bg-slate-50 border-transparent'}`}>
                                    <div className="flex items-center gap-2"><span className="text-xs font-bold bg-card px-1.5 py-0.5 rounded shadow-sm">{p.number}</span> <span className="text-sm truncate">{p.name}</span></div>
                                    <div className="flex items-center gap-1">
                                        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={()=>updatePlayerGoals(p.id,-1)} disabled={goals===0}><Minus className="size-3"/></Button>
                                        <span className="text-sm font-bold w-4 text-center">{goals}</span>
                                        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={()=>updatePlayerGoals(p.id,1)}><Plus className="size-3"/></Button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white" onClick={saveScore}>Enregistrer le score</Button>
            </div>
        </div>
    );
}

// --- COMPOSANT PRINCIPAL ---

export function MatchManagement({ matches, players, onAddMatch, onAddMatches, onDeleteMatch, onUpdateMatch, onCancelMatch }: MatchManagementProps) {
    // --- ÉTATS ---
    const [date, setDate] = useState<Date>(new Date());
    const [time, setTime] = useState('15:00');
    const [opponent, setOpponent] = useState('');
    const [location, setLocation] = useState('');
    const [isHome, setIsHome] = useState(true);

    // Quel match est ouvert ?
    const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);
    const [mode, setMode] = useState<Mode>(null);

    // États temporaires
    const [rdvTime, setRdvTime] = useState('');
    const [rdvLocation, setRdvLocation] = useState('');
    const [tempScoreTeam, setTempScoreTeam] = useState<string>('');
    const [tempScoreOpponent, setTempScoreOpponent] = useState<string>('');
    const [tempScorers, setTempScorers] = useState<string[]>([]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- LOGIQUE IMPORTS ---
    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            file.name.endsWith('.csv') ? parseCSV(content) : parseICS(content);
        };
        reader.readAsText(file);
    };

    const parseCSV = (content: string) => {
        const lines = content.split('\n');
        const newMatches: Match[] = [];
        lines.forEach((line, index) => {
            if (index === 0 || !line.trim()) return;
            const cols = line.split(';').map(c => c.replace(/"/g, '').trim());
            if (cols.length < 8) return;
            const [,, , , dateRaw, timeRaw, teamA, , teamB, , lieu] = cols;
            if (!dateRaw || !teamA || !teamB) return;
            let formattedDate = '';
            try { formattedDate = format(parse(dateRaw, 'dd.MM.yyyy', new Date()), 'yyyy-MM-dd'); } catch (e) { return; }
            const myTeamKeywords = ['RACING', 'LAUSANNE'];
            const isMeTeamA = myTeamKeywords.some(k => teamA.toUpperCase().includes(k));
            const isMatchHome = isMeTeamA;
            const cleanOpponent = isMeTeamA ? teamB : teamA;
            const formattedTime = timeRaw || '00:00';
            const isDuplicate = matches.some(m => m.date === formattedDate && (m.time === formattedTime || m.opponent === cleanOpponent)) || newMatches.some(m => m.date === formattedDate && (m.time === formattedTime || m.opponent === cleanOpponent));
            if (!isDuplicate) {
                newMatches.push({
                    id: Date.now().toString() + Math.random().toString(),
                    date: formattedDate, time: formattedTime, opponent: cleanOpponent.trim(), location: lieu || 'Terrain inconnu',
                    isHome: isMatchHome, convokedPlayers: [], scorers: [], rdvTime: '', rdvLocation: ''
                });
            }
        });
        if (newMatches.length > 0) { onAddMatches(newMatches); alert(`${newMatches.length} matchs importés !`); }
        else alert("Aucun nouveau match trouvé.");
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const parseICS = (icsContent: string) => {
        const unfolded = icsContent.replace(/\r\n /g, '').replace(/\n /g, '');
        const events = unfolded.split('BEGIN:VEVENT');
        const newMatches: Match[] = [];
        events.forEach(event => {
            if (!event.includes('END:VEVENT')) return;
            const dtStartMatch = event.match(/DTSTART(?:;.*)?:(\d{8})T(\d{4,6})/);
            const summaryMatch = event.match(/SUMMARY:(.*)/);
            const locationMatch = event.match(/LOCATION:(.*)/);
            if (dtStartMatch && summaryMatch) {
                const dateRaw = dtStartMatch[1];
                const timeRaw = dtStartMatch[2];
                const formattedDate = `${dateRaw.substring(0, 4)}-${dateRaw.substring(4, 6)}-${dateRaw.substring(6, 8)}`;
                const formattedTime = `${timeRaw.substring(0, 2)}:${timeRaw.substring(2, 4)}`;
                const summary = summaryMatch[1].replace(/\\,/g, ',').trim();
                const location = locationMatch ? locationMatch[1].replace(/\\,/g, ',').trim() : 'Terrain inconnu';
                const parts = summary.split(' - ');
                let isMatchHome = true;
                let cleanOpponent = summary;
                if (parts.length >= 2) {
                    if (parts[0].toUpperCase().includes('RACING')) { isMatchHome = true; cleanOpponent = parts[1]; }
                    else if (parts[1].toUpperCase().includes('RACING')) { isMatchHome = false; cleanOpponent = parts[0]; }
                }
                const isDuplicate = matches.some(m => m.date === formattedDate && m.time === formattedTime) || newMatches.some(m => m.date === formattedDate && m.time === formattedTime);
                if (!isDuplicate) {
                    newMatches.push({
                        id: Date.now().toString() + Math.random().toString(),
                        date: formattedDate, time: formattedTime, opponent: cleanOpponent.trim(), location: location,
                        isHome: isMatchHome, convokedPlayers: [], rdvTime: '', rdvLocation: ''
                    });
                }
            }
        });
        if (newMatches.length > 0) { onAddMatches(newMatches); alert(`${newMatches.length} matchs importés !`); }
        else alert("Aucun nouveau match trouvé.");
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // --- GESTION OUVERTURE/FERMETURE ---
    const toggleExpand = (match: Match, newMode: Mode) => {
        if (expandedMatchId === match.id && mode === newMode) {
            // Si on clique sur le même bouton, on ferme
            setExpandedMatchId(null);
            setMode(null);
        } else {
            // Sinon on ouvre
            setExpandedMatchId(match.id);
            setMode(newMode);
            // Init states
            setRdvTime(match.rdvTime || '');
            setRdvLocation(match.rdvLocation || '');
            setTempScoreTeam(match.scoreTeam !== undefined ? match.scoreTeam.toString() : '0');
            setTempScoreOpponent(match.scoreOpponent !== undefined ? match.scoreOpponent.toString() : '0');
            setTempScorers(match.scorers || []);
        }
    };

    // --- LOGIQUE METIER ---
    const selectedMatch = matches.find(m => m.id === expandedMatchId);

    const handleScoreChange = (team: 'team' | 'opponent', value: string) => {
        if (team === 'team') setTempScoreTeam(value); else setTempScoreOpponent(value);
    };
    const updatePlayerGoals = (playerId: string, delta: number) => {
        const currentCount = tempScorers.filter(id => id === playerId).length;
        const newCount = Math.max(0, currentCount + delta);
        const otherScorers = tempScorers.filter(id => id !== playerId);
        setTempScorers([...otherScorers, ...Array(newCount).fill(playerId)]);
        if (delta > 0) setTempScoreTeam(prev => (parseInt(prev || '0') + 1).toString());
    };
    const saveScore = () => {
        if (!selectedMatch) return;
        onUpdateMatch(selectedMatch.id, { scoreTeam: parseInt(tempScoreTeam) || 0, scoreOpponent: parseInt(tempScoreOpponent) || 0, scorers: tempScorers });
        setExpandedMatchId(null);
    };
    const togglePlayerConvocation = (playerId: string) => {
        if (!selectedMatch) return;
        const currentList = selectedMatch.convokedPlayers || [];
        const newList = currentList.includes(playerId) ? currentList.filter(id => id !== playerId) : [...currentList, playerId];
        onUpdateMatch(selectedMatch.id, { convokedPlayers: newList });
    };
    const updateRdvDetails = () => { if (selectedMatch) onUpdateMatch(selectedMatch.id, { rdvTime, rdvLocation }); };

    // --- WHATSAPP ---
    const whatsappMessage = useMemo(() => {
        if (!selectedMatch) return '';
        const convokedList = players.filter(p => (selectedMatch.convokedPlayers || []).includes(p.id));
        const dateFormatted = format(parseISO(selectedMatch.date), 'EEEE d MMMM', { locale: fr });
        const sortedPlayers = convokedList.sort((a, b) => {
            const posA = POSITION_ORDER.indexOf(a.position);
            const posB = POSITION_ORDER.indexOf(b.position);
            if(posA !== posB) return posA - posB;
            return a.number - b.number;
        });
        return `⚽ *CONVOCATION MATCH vs ${selectedMatch.opponent.toUpperCase()}* ⚽\n` +
            `📅 ${dateFormatted} | 🕒 ${selectedMatch.time}\n` +
            `📍 ${selectedMatch.isHome ? 'Domicile' : 'Extérieur'} : ${selectedMatch.location}\n` +
            `🚌 RDV : ${rdvTime || '???'} ${rdvLocation ? `(${rdvLocation})` : ''}\n\n` +
            `👥 *Joueurs convoqués (${sortedPlayers.length}) :*\n` +
            sortedPlayers.map(p => `- ${p.name} (${p.number})`).join('\n') +
            `\n❌ Absent ? Prévenir le coach !`;
    }, [selectedMatch, players, rdvTime, rdvLocation]);
    const copyToClipboard = () => { navigator.clipboard.writeText(whatsappMessage); alert("Message copié !"); };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!opponent || !location) return;
        onAddMatch({
            date: format(date, 'yyyy-MM-dd'), time, opponent, location, isHome,
            convokedPlayers: [], scorers: [], scoreTeam: undefined, scoreOpponent: undefined
        });
        setDate(new Date()); setTime('15:00'); setOpponent(''); setLocation(''); setIsHome(true);
    };

    const sortedMatches = [...matches].sort((a, b) => parseISO(`${a.date}T${a.time}`).getTime() - parseISO(`${b.date}T${b.time}`).getTime());
    const now = new Date();
    const upcomingMatches = sortedMatches.filter(m => !isBefore(parseISO(`${m.date}T${m.time}`), now) && m.scoreTeam === undefined);
    const pastMatches = sortedMatches.filter(m => isBefore(parseISO(`${m.date}T${m.time}`), now) || m.scoreTeam !== undefined).reverse();
    const getScorersNames = (match: Match) => {
        if (!match.scorers || match.scorers.length === 0) return null;
        const counts: Record<string, number> = {};
        match.scorers.forEach(id => counts[id] = (counts[id] || 0) + 1);
        return Object.entries(counts).map(([id, count]) => {
            const p = players.find(player => player.id === id);
            return p ? `${p.name} ${count > 1 ? `(x${count})` : ''}` : 'Inconnu';
        }).join(', ');
    };

    return (
        <div className="grid gap-6 md:grid-cols-3 relative">
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".ics,.csv" className="hidden" />

            <Card className="md:col-span-1 h-fit">
                <CardHeader><CardTitle>Nouveau Match</CardTitle></CardHeader>
                <CardContent>
                    <div className="mb-6 pb-6 border-b border-dashed">
                        <Button variant="outline" className="w-full bg-green-50 text-green-700 border-green-200 hover:bg-green-100 mb-2 dark:border-slate-600" onClick={() => fileInputRef.current?.click()}>
                            <FileSpreadsheet className="mr-2 size-4" /> Importer CSV / Excel
                        </Button>
                        <div className="text-center text-xs text-muted-foreground">Supporte aussi le format .ics</div>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2"><Label>Date</Label><Input type="date" value={format(date, 'yyyy-MM-dd')} onChange={e => setDate(parseISO(e.target.value))} className="dark:border-slate-600 dark:bg-slate-800"/></div>
                        <div className="space-y-2"><Label>Heure</Label><Input type="time" value={time} onChange={e => setTime(e.target.value)} className="dark:border-slate-600 dark:bg-slate-800"/></div>
                        <div className="space-y-2"><Label>Adversaire</Label><Input value={opponent} onChange={e => setOpponent(e.target.value)} placeholder="Nom équipe" className="dark:border-slate-600 dark:bg-slate-800"/></div>
                        <div className="space-y-2"><Label>Lieu</Label><Input value={location} onChange={e => setLocation(e.target.value)} placeholder="Stade" className="dark:border-slate-600 dark:bg-slate-800"/></div>
                        <div className="flex justify-between items-center"><Label>Domicile</Label><Switch checked={isHome} onCheckedChange={setIsHome}/></div>
                        <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700"><Plus className="mr-2 size-4"/>Ajouter</Button>
                    </form>
                </CardContent>
            </Card>

            <div className="md:col-span-2 space-y-6">
                <div className="space-y-3">
                    <h3 className="text-lg font-bold text-orange-800 flex items-center gap-2"><CalendarIcon className="size-5"/> Matchs à venir</h3>
                    {upcomingMatches.length === 0 && <p className="text-muted-foreground italic">Aucun match prévu.</p>}

                    {upcomingMatches.map(match => {
                        const isExpanded = expandedMatchId === match.id;
                        const activeMode = isExpanded ? mode : null;

                        return (
                            <div key={match.id} className={`border rounded-2xl shadow-sm overflow-hidden transition-all duration-300 ${match.isCancelled ? 'bg-muted border-border opacity-75' : 'bg-card'} ${isExpanded && !match.isCancelled ? 'ring-2 ring-orange-400 shadow-md' : 'hover:border-orange-300'}`}>

                                {/* RÉSUMÉ DU MATCH (Header) */}
                                <div className="p-4 flex flex-col md:flex-row justify-between gap-4">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <Badge className={match.isHome ? 'bg-green-600' : 'bg-blue-600'}>{match.isHome ? 'DOM' : 'EXT'}</Badge>
                                            {match.isCancelled && <Badge className="bg-red-600">ANNULÉ</Badge>}
                                            <span className={`font-bold text-lg ${match.isCancelled ? 'line-through text-muted-foreground' : ''}`}>VS {match.opponent}</span>
                                        </div>
                                        <div className="text-sm text-muted-foreground flex items-center gap-3">
                                            <span className="flex items-center gap-1"><CalendarIcon className="size-3"/> {format(parseISO(match.date), 'dd MMMM', {locale:fr})}</span>
                                            <span className="flex items-center gap-1"><Clock className="size-3"/> {match.time}</span>
                                            <span className="flex items-center gap-1"><MapPin className="size-3"/> {match.location}</span>
                                        </div>
                                        {!match.isCancelled && match.convokedPlayers && match.convokedPlayers.length > 0 && <Badge variant="outline" className="mt-2 text-xs border-orange-200 text-orange-700 bg-orange-50">{match.convokedPlayers.length} Convoqués</Badge>}
                                    </div>
                                    <div className="flex items-center gap-2 flex-wrap justify-end">
                                        {!match.isCancelled && (<>
                                            <Button
                                                variant={activeMode === 'CONVOCATION' ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => toggleExpand(match, 'CONVOCATION')}
                                                className={`${activeMode === 'CONVOCATION' ? 'bg-orange-600 hover:bg-orange-700' : 'text-blue-600 border-blue-200 hover:bg-blue-50'}`}
                                            >
                                                <Users className="size-4 mr-2"/> {activeMode === 'CONVOCATION' ? 'Fermer' : 'Convoc'}
                                            </Button>
                                            <Button
                                                variant={activeMode === 'SCORE' ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => toggleExpand(match, 'SCORE')}
                                                className={`${activeMode === 'SCORE' ? 'bg-green-600 hover:bg-green-700' : 'text-green-600 border-green-200 hover:bg-green-50'}`}
                                            >
                                                <Activity className="size-4"/>
                                            </Button>
                                        </>)}
                                        <Button
                                            variant="ghost" size="sm"
                                            onClick={() => { if (window.confirm(match.isCancelled ? 'Rétablir ce match ?' : 'Annuler ce match ?')) onCancelMatch(match.id); }}
                                            className={match.isCancelled ? 'text-green-600 hover:bg-green-50' : 'text-red-400 hover:text-red-600 hover:bg-red-50'}
                                        >
                                            {match.isCancelled ? <Undo2 className="size-4"/> : <Ban className="size-4"/>}
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => onDeleteMatch(match.id)} className="text-red-400 hover:text-red-600"><Trash2 className="size-4"/></Button>
                                    </div>
                                </div>

                                {/* ZONE D'EXPANSION */}
                                {isExpanded && activeMode === 'CONVOCATION' && (
                                    <ConvocationPanel
                                        match={match}
                                        selectedMatch={selectedMatch}
                                        players={players}
                                        rdvTime={rdvTime}
                                        rdvLocation={rdvLocation}
                                        onRdvTimeChange={setRdvTime}
                                        onRdvLocationChange={setRdvLocation}
                                        updateRdvDetails={updateRdvDetails}
                                        togglePlayerConvocation={togglePlayerConvocation}
                                        whatsappMessage={whatsappMessage}
                                        copyToClipboard={copyToClipboard}
                                        onClose={() => toggleExpand(match, 'CONVOCATION')}
                                    />
                                )}

                                {isExpanded && activeMode === 'SCORE' && (
                                    <ScorePanel
                                        players={players}
                                        selectedMatch={selectedMatch}
                                        tempScoreTeam={tempScoreTeam}
                                        tempScoreOpponent={tempScoreOpponent}
                                        tempScorers={tempScorers}
                                        onScoreChange={handleScoreChange}
                                        updatePlayerGoals={updatePlayerGoals}
                                        saveScore={saveScore}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>
                <div className="space-y-3">
                    <h3 className="text-lg font-bold text-muted-foreground flex items-center gap-2"><Trophy className="size-5"/> Historique</h3>
                    {pastMatches.map(match => {
                        const isExpanded = expandedMatchId === match.id;
                        const activeMode = isExpanded ? mode : null;
                        return (
                            <div key={match.id} className={`bg-muted border rounded-lg overflow-hidden transition-all ${isExpanded ? 'ring-2 ring-orange-400 shadow-md' : ''}`}>
                                <div className="p-3 flex flex-col md:flex-row gap-3">
                                    <div className="flex-1 flex items-center gap-4">
                                        <div className={`text-2xl font-bold font-mono px-3 py-1 rounded bg-card border ${(match.scoreTeam||0)>(match.scoreOpponent||0)?'text-green-600 border-green-200':(match.scoreTeam||0)===(match.scoreOpponent||0)?'text-muted-foreground border-border':'text-red-600 border-red-200'}`}>{match.scoreTeam ?? '-'} : {match.scoreOpponent ?? '-'}</div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className={`font-bold text-foreground ${match.isCancelled ? 'line-through text-muted-foreground' : ''}`}>VS {match.opponent}</span>
                                                {match.isCancelled && <Badge className="bg-red-600 text-xs">ANNULÉ</Badge>}
                                            </div>
                                            <div className="text-xs text-muted-foreground">{format(parseISO(match.date), 'dd MMM yyyy', {locale:fr})}</div>
                                            {!match.isCancelled && getScorersNames(match)&&<div className="text-xs text-orange-700 font-medium mt-1">⚽ {getScorersNames(match)}</div>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 self-end md:self-center">
                                        {!match.isCancelled && (<>
                                            <Button
                                                variant={activeMode === 'CONVOCATION' ? 'default' : 'ghost'}
                                                size="sm"
                                                onClick={() => toggleExpand(match, 'CONVOCATION')}
                                                className={`text-xs ${activeMode === 'CONVOCATION' ? 'bg-orange-600 hover:bg-orange-700 text-white' : 'text-blue-500 hover:text-blue-700'}`}
                                            >
                                                <Users className="size-3 mr-1"/> Convoc
                                            </Button>
                                            <Button
                                                variant={activeMode === 'SCORE' ? 'default' : 'ghost'}
                                                size="sm"
                                                onClick={() => toggleExpand(match, 'SCORE')}
                                                className={`text-xs ${activeMode === 'SCORE' ? 'bg-green-600 hover:bg-green-700 text-white' : 'text-muted-foreground hover:text-orange-600'}`}
                                            >
                                                Score
                                            </Button>
                                        </>)}
                                        <Button
                                            variant="ghost" size="sm"
                                            onClick={() => { if (window.confirm(match.isCancelled ? 'Rétablir ce match ?' : 'Annuler ce match ?')) onCancelMatch(match.id); }}
                                            className={match.isCancelled ? 'text-green-600 hover:bg-green-50' : 'text-red-400 hover:bg-red-50'}
                                        >
                                            {match.isCancelled ? <Undo2 className="size-3"/> : <Ban className="size-3"/>}
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onDeleteMatch(match.id)}><Trash2 className="size-3 text-red-400"/></Button>
                                    </div>
                                </div>

                                {isExpanded && activeMode === 'CONVOCATION' && (
                                    <ConvocationPanel
                                        match={match}
                                        selectedMatch={selectedMatch}
                                        players={players}
                                        rdvTime={rdvTime}
                                        rdvLocation={rdvLocation}
                                        onRdvTimeChange={setRdvTime}
                                        onRdvLocationChange={setRdvLocation}
                                        updateRdvDetails={updateRdvDetails}
                                        togglePlayerConvocation={togglePlayerConvocation}
                                        whatsappMessage={whatsappMessage}
                                        copyToClipboard={copyToClipboard}
                                        onClose={() => toggleExpand(match, 'CONVOCATION')}
                                        isHistory={true}
                                    />
                                )}

                                {isExpanded && activeMode === 'SCORE' && (
                                    <ScorePanel
                                        players={players}
                                        selectedMatch={selectedMatch}
                                        tempScoreTeam={tempScoreTeam}
                                        tempScoreOpponent={tempScoreOpponent}
                                        tempScorers={tempScorers}
                                        onScoreChange={handleScoreChange}
                                        updatePlayerGoals={updatePlayerGoals}
                                        saveScore={saveScore}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
