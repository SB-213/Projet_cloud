import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { Save, CalendarIcon, ChevronLeft, ChevronRight, Package, Goal, Ban, Undo2, Copy } from 'lucide-react';
import { Player, Training, RecurringSchedule, Injury } from '../../types';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { format, addDays, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';

interface AttendanceTrackerProps {
    players: Player[];
    trainings: Training[];
    recurringSchedule: RecurringSchedule;
    onSaveTraining: (date: string, attendees: string[], assignedMaterial: string[], assignedGoals: string[]) => void;
    selectedDate: Date;
    onDateChange: (date: Date) => void;
    onCancelTraining: (date: string) => void;
    injuries?: Injury[];
}

export function AttendanceTracker({
                                      players = [],
                                      trainings = [],
                                      recurringSchedule,
                                      onSaveTraining,
                                      selectedDate,
                                      onDateChange,
                                      onCancelTraining,
                                      injuries = []
                                  }: AttendanceTrackerProps) {

    const [attendees, setAttendees] = useState<Set<string>>(new Set());

    // On détecte si l'entraînement actuel est annulé
    const currentTraining = trainings.find(t => t.date === format(selectedDate, 'yyyy-MM-dd'));
    const isCancelled = currentTraining?.isCancelled || false;

    useEffect(() => {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const training = trainings.find(t => t.date === dateStr);

        if (training) {
            setAttendees(new Set(training.attendees || []));
        } else {
            if (players && players.length > 0) {
                setAttendees(new Set(players.map(p => p.id)));
            } else {
                setAttendees(new Set());
            }
        }
    }, [selectedDate, trainings, players]);

    const dailyAssignments = useMemo(() => {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');

        const getPriorityList = (taskType: 'material' | 'goals') => {
            const counts = new Map<string, number>();
            players.forEach(p => counts.set(p.id, 0));

            trainings.forEach(t => {
                if (t.isCancelled) return;
                if (t.date === dateStr) return;

                const assigned = taskType === 'material' ? t.assignedMaterial : t.assignedGoals;
                if (assigned) {
                    assigned.forEach(id => {
                        counts.set(id, (counts.get(id) || 0) + 1);
                    });
                }
            });

            return [...players].sort((a, b) => {
                const countA = counts.get(a.id) || 0;
                const countB = counts.get(b.id) || 0;
                if (countA !== countB) return countA - countB;

                const seed = dateStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                const scoreA = (seed + a.id.charCodeAt(0)) % 100;
                const scoreB = (seed + b.id.charCodeAt(0)) % 100;
                return scoreA - scoreB;
            });
        };

        const materialPriority = getPriorityList('material');
        const goalsPriority = getPriorityList('goals');

        const presentMaterialCandidates = materialPriority.filter(p => attendees.has(p.id));
        const selectedMaterial = presentMaterialCandidates.slice(0, 4).map(p => p.id);

        const presentGoalsCandidates = goalsPriority.filter(p => attendees.has(p.id) && !selectedMaterial.includes(p.id));
        const selectedGoals = presentGoalsCandidates.slice(0, 4).map(p => p.id);

        return { material: selectedMaterial, goals: selectedGoals };

    }, [selectedDate, attendees, trainings, players]);

    const toggleAbsent = (playerId: string) => {
        if (isCancelled) return;
        const newAttendees = new Set(attendees);
        if (newAttendees.has(playerId)) newAttendees.delete(playerId);
        else newAttendees.add(playerId);
        setAttendees(newAttendees);
    };

    const handleSave = () => {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        onSaveTraining(dateStr, Array.from(attendees), dailyAssignments.material, dailyAssignments.goals);
    };

    const handleCancellation = () => {
        if (window.confirm(isCancelled ? "Voulez-vous rétablir cet entraînement ?" : "Êtes-vous sûr de vouloir ANNULER cet entraînement ?")) {
            onCancelTraining(format(selectedDate, 'yyyy-MM-dd'));
        }
    };

    const getName = (id: string) => players.find(p => p.id === id)?.name || 'Inconnu';

    // --- NOUVELLE FONCTION COPIE WHATSAPP ---
    const handleCopyDuties = () => {
        const dateFormatted = format(selectedDate, 'EEEE d MMMM', { locale: fr });
        const matNames = dailyAssignments.material.map(getName).join(', ');
        const goalNames = dailyAssignments.goals.map(getName).join(', ');

        const message =
            `🧹 *CORVÉES DU ${dateFormatted.toUpperCase()}*\n\n` +
            `📦 *Matériel :* ${matNames || 'Personne'}\n` +
            `🥅 *Buts :* ${goalNames || 'Personne'}`;

        navigator.clipboard.writeText(message);
        alert("Message des corvées copié !");
    };
    // ----------------------------------------

    const safeDays = recurringSchedule?.days || [];
    const getNextTrainingDay = (fromDate: Date, direction: 'next' | 'prev') => {
        if (safeDays.length === 0) return null;
        for (let i = 1; i <= 7; i++) {
            const checkDate = direction === 'next' ? addDays(fromDate, i) : subDays(fromDate, i);
            if (safeDays.includes(checkDate.getDay())) return checkDate;
        }
        return null;
    };

    const isTrainingDay = (date: Date) => safeDays.includes(date.getDay());
    const presentCount = attendees.size;
    const absentCount = (players?.length || 0) - presentCount;

    return (
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Sélectionner une date</CardTitle>
                    <CardDescription>Date de l'entraînement</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                    <div className="w-full space-y-4">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full justify-start dark:border-slate-600">
                                    <CalendarIcon className="mr-2 size-4" />
                                    {format(selectedDate, 'PPP', { locale: fr })}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={selectedDate}
                                    onSelect={(date) => date && onDateChange(date)}
                                    locale={fr}
                                    modifiers={{ trainingDay: (date) => isTrainingDay(date) }}
                                    modifiersStyles={{ trainingDay: { fontWeight: 'bold', textDecoration: 'underline' } }}
                                />
                            </PopoverContent>
                        </Popover>

                        <div className="flex gap-2">
                            <Button variant="outline" className="flex-1 dark:border-slate-600" onClick={() => {
                                const d = getNextTrainingDay(selectedDate, 'prev');
                                if(d) onDateChange(d);
                            }}><ChevronLeft className="size-4 mr-1"/> Précédent</Button>
                            <Button variant="outline" className="flex-1 dark:border-slate-600" onClick={() => {
                                const d = getNextTrainingDay(selectedDate, 'next');
                                if(d) onDateChange(d);
                            }}>Suivant <ChevronRight className="size-4 ml-1"/></Button>
                        </div>
                    </div>

                    <div className="w-full space-y-3 mt-4">
                        {/* LIGNE PRÉSENTS */}
                        <div className={`flex justify-between items-center p-4 rounded-lg border ${isCancelled ? 'bg-muted border-border opacity-50' : 'bg-green-50 border-green-100'}`}>
                            <span className={`font-medium text-lg ${isCancelled ? 'text-muted-foreground' : 'text-green-800'}`}>
                                Présents
                            </span>
                            <span
                                style={{ backgroundColor: isCancelled ? '#6b7280' : '#16a34a', color: 'white' }}
                                className="flex items-center justify-center min-w-[3rem] px-4 py-1 rounded-full text-base font-bold shadow-sm"
                            >
                                {isCancelled ? '-' : presentCount}
                            </span>
                        </div>

                        {/* LIGNE ABSENTS */}
                        <div className={`flex justify-between items-center p-4 rounded-lg border ${isCancelled ? 'bg-muted border-border opacity-50' : 'bg-red-50 border-red-100'}`}>
                            <span className={`font-medium text-lg ${isCancelled ? 'text-muted-foreground' : 'text-red-800'}`}>
                                Absents
                            </span>
                            <span
                                style={{ backgroundColor: isCancelled ? '#6b7280' : '#dc2626', color: 'white' }}
                                className="flex items-center justify-center min-w-[3rem] px-4 py-1 rounded-full text-base font-bold shadow-sm"
                            >
                                {isCancelled ? '-' : absentCount}
                            </span>
                        </div>
                    </div>

                    {!isCancelled && players.length > 0 && (
                        <div className="w-full mt-6 space-y-4 pt-4 border-t">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-foreground flex items-center gap-2">
                                    <Package className="size-4 text-orange-600" />
                                    Corvées du jour
                                </h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleCopyDuties}
                                    className="text-xs text-blue-600 hover:bg-blue-50 h-8"
                                >
                                    <Copy className="size-3 mr-2" />
                                    WhatsApp
                                </Button>
                            </div>

                            <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                <div className="text-sm font-bold text-blue-800 mb-2 flex items-center gap-2">
                                    <Package className="size-3" /> Matériel (4)
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {dailyAssignments.material.length > 0 ? dailyAssignments.material.map(id => (
                                        <Badge key={id} variant="secondary" className="bg-card text-blue-700 border-blue-200">
                                            {getName(id)}
                                        </Badge>
                                    )) : <span className="text-xs text-muted-foreground italic">Pas assez de présents</span>}
                                </div>
                            </div>

                            <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                <div className="text-sm font-bold text-blue-800 mb-2 flex items-center gap-2">
                                    <Goal className="size-3" /> Buts (4)
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {dailyAssignments.goals.length > 0 ? dailyAssignments.goals.map(id => (
                                        <Badge key={id} variant="secondary" className="bg-card text-blue-700 border-blue-200">
                                            {getName(id)}
                                        </Badge>
                                    )) : <span className="text-xs text-muted-foreground italic">Pas assez de présents</span>}
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
                <CardHeader>
                    <CardTitle>Liste des joueurs</CardTitle>
                    <CardDescription>
                        {isCancelled ? "Entraînement annulé" : "Cochez si le joueur est ABSENT"}
                    </CardDescription>
                </CardHeader>
                <CardContent>

                    {isCancelled && (
                        <div className="absolute inset-0 z-10 bg-card/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6">
                            <div className="bg-red-100 p-4 rounded-full mb-4">
                                <Ban className="size-12 text-red-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-red-700 mb-2">ENTRAÎNEMENT ANNULÉ</h3>
                            <p className="text-muted-foreground max-w-xs mb-6">
                                Cette journée est marquée comme annulée. Les statistiques ne seront pas comptabilisées.
                            </p>
                            <Button onClick={handleCancellation} variant="outline" className="border-red-200 text-red-700 hover:bg-red-50">
                                <Undo2 className="mr-2 size-4" />
                                Rétablir l'entraînement
                            </Button>
                        </div>
                    )}

                    <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
                        {(players || []).map((player) => {
                            const isAbsent = !attendees.has(player.id);
                            const isMaterial = !isCancelled && dailyAssignments.material.includes(player.id);
                            const isGoals = !isCancelled && dailyAssignments.goals.includes(player.id);
                            const dateStr = format(selectedDate, 'yyyy-MM-dd');
                            const isInjured = injuries.some(i => i.playerId === player.id && dateStr >= i.startDate && (!i.endDate || dateStr <= i.endDate));

                            return (
                                <div
                                    key={player.id}
                                    onClick={() => toggleAbsent(player.id)}
                                    className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                        isAbsent
                                            ? 'bg-red-50 border-red-200'
                                            : 'bg-card border-border hover:border-orange-200'
                                    }`}
                                >
                                    <Checkbox
                                        id={`player-${player.id}`}
                                        checked={isAbsent}
                                        onCheckedChange={() => toggleAbsent(player.id)}
                                        disabled={isCancelled}
                                        className="data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
                                    />

                                    <div className={`flex-1 flex items-center justify-between ${isAbsent ? 'opacity-60' : ''}`}>
                                        <div className="flex items-center gap-3">
                                            <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                                                isAbsent ? 'bg-muted text-muted-foreground' : 'bg-orange-100 text-orange-700'
                                            }`}>
                                                {player.number}
                                            </div>
                                            <div>
                                                <div className={`font-medium ${isAbsent ? 'line-through decoration-red-500' : 'text-foreground'}`}>
                                                    {player.name}
                                                </div>
                                                <div className="text-xs text-muted-foreground flex items-center gap-2 flex-wrap">
                                                    {player.position}
                                                    {isInjured && <span className="text-red-600 font-bold">• 🤕 Blessé</span>}
                                                    {!isAbsent && isMaterial && <span className="text-blue-600 font-bold">• Matériel</span>}
                                                    {!isAbsent && isGoals && <span className="text-blue-600 font-bold">• Buts</span>}
                                                </div>
                                            </div>
                                        </div>

                                        {isAbsent ? (
                                            <Badge variant="destructive" className="ml-2">ABSENT</Badge>
                                        ) : (
                                            <span className="text-xs text-green-600 font-medium px-2 py-1 bg-green-50 rounded-full">PRÉSENT</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex flex-col gap-3 mt-6">
                        <Button onClick={handleSave} className="w-full bg-orange-600 hover:bg-orange-700 py-6" disabled={isCancelled}>
                            <Save className="mr-2 size-5" />
                            VALIDER LA FEUILLE DE PRÉSENCE
                        </Button>

                        {!isCancelled && (
                            <Button
                                onClick={handleCancellation}
                                variant="ghost"
                                className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                                <Ban className="mr-2 size-4" />
                                Annuler cet entraînement
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
