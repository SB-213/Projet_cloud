import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { Calendar } from './ui/calendar';
import { Badge } from './ui/badge';
import { Save, Calendar as CalendarIcon, Clock, CheckCircle2 } from 'lucide-react';
import { RecurringSchedule, Training, Exercise } from '../App';
import { format, addDays, isSameDay, parseISO, isBefore, startOfDay, isValid } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TrainingScheduleProps {
    recurringSchedule: RecurringSchedule;
    trainings: Training[];
    exercises: Exercise[]; // <--- AJOUT ICI
    onUpdateSchedule: (schedule: RecurringSchedule) => void;
}

const DAYS_OF_WEEK = [
    { value: 1, label: 'Lundi' },
    { value: 2, label: 'Mardi' },
    { value: 3, label: 'Mercredi' },
    { value: 4, label: 'Jeudi' },
    { value: 5, label: 'Vendredi' },
    { value: 6, label: 'Samedi' },
    { value: 0, label: 'Dimanche' },
];

const CATEGORY_COLORS: Record<string, string> = {
    'Échauffement': 'bg-orange-500',
    'Technique': 'bg-blue-500',
    'Tactique': 'bg-purple-500',
    'Physique': 'bg-red-500',
    'Jeu': 'bg-green-500',
    'Récupération': 'bg-cyan-500',
};

export function TrainingSchedule({ recurringSchedule, trainings, exercises, onUpdateSchedule }: TrainingScheduleProps) {
    const [selectedDays, setSelectedDays] = useState<number[]>(recurringSchedule.days);

    // --- INITIALISATION DES DATES ---
    const [startDate, setStartDate] = useState<Date>(() => {
        try {
            return recurringSchedule.startDate ? parseISO(recurringSchedule.startDate) : new Date();
        } catch (e) {
            return new Date();
        }
    });

    const [endDate, setEndDate] = useState<Date>(() => {
        try {
            return recurringSchedule.endDate ? parseISO(recurringSchedule.endDate) : addDays(new Date(), 90);
        } catch (e) {
            return addDays(new Date(), 90);
        }
    });

    useEffect(() => {
        if (isBefore(endDate, startDate)) {
            setEndDate(addDays(startDate, 1));
        }
    }, [startDate]);

    const toggleDay = (dayValue: number) => {
        setSelectedDays(prev =>
            prev.includes(dayValue)
                ? prev.filter(d => d !== dayValue)
                : [...prev, dayValue].sort()
        );
    };

    const handleSave = () => {
        onUpdateSchedule({
            days: selectedDays,
            startDate: format(startDate, 'yyyy-MM-dd'),
            endDate: format(endDate, 'yyyy-MM-dd'),
        });
        alert("Planning sauvegardé avec succès !");
    };

    const generatedTrainings = useMemo(() => {
        const dates: Date[] = [];
        if (!isValid(startDate) || !isValid(endDate)) return [];

        let current = startOfDay(startDate);
        const end = startOfDay(endDate);

        let count = 0;
        while ((isBefore(current, end) || isSameDay(current, end)) && count < 365) {
            if (selectedDays.includes(current.getDay())) {
                dates.push(current);
            }
            current = addDays(current, 1);
            count++;
        }
        return dates;
    }, [selectedDays, startDate, endDate]);

    return (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-3 items-start">

            {/* COLONNE GAUCHE (1/3) : CONFIGURATION */}
            <Card className="md:col-span-1 h-fit shadow-md">
                <CardHeader className="bg-orange-50/50 pb-4">
                    <CardTitle className="text-lg">Configuration</CardTitle>
                    <CardDescription>Définissez la saison</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                    <div className="space-y-3">
                        <Label className="text-base font-bold flex items-center gap-2">
                            1. Jours d'entraînement
                        </Label>
                        <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-lg border">
                            {DAYS_OF_WEEK.map((day) => (
                                <div key={day.value} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`day-${day.value}`}
                                        checked={selectedDays.includes(day.value)}
                                        onCheckedChange={() => toggleDay(day.value)}
                                    />
                                    <Label htmlFor={`day-${day.value}`} className="cursor-pointer font-medium text-sm">
                                        {day.label}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="border-t pt-4 space-y-4">
                        <Label className="text-base font-bold flex items-center gap-2">
                            2. Période
                        </Label>
                        <div className="space-y-2">
                            <span className="text-sm font-semibold text-gray-700">Date de début :</span>
                            <div className="border rounded-md p-1 bg-white flex justify-center">
                                <Calendar
                                    mode="single"
                                    selected={startDate}
                                    onSelect={(date) => date && setStartDate(date)}
                                    locale={fr}
                                    className="rounded-md border-0"
                                />
                            </div>
                        </div>
                        <div className="space-y-2 pt-2">
                            <span className="text-sm font-semibold text-gray-700">Date de fin :</span>
                            <div className="border rounded-md p-1 bg-white flex justify-center">
                                <Calendar
                                    mode="single"
                                    selected={endDate}
                                    onSelect={(date) => date && setEndDate(date)}
                                    locale={fr}
                                    disabled={(date) => isBefore(date, startDate)}
                                    className="rounded-md border-0"
                                />
                            </div>
                        </div>
                    </div>

                    <Button onClick={handleSave} className="w-full bg-orange-600 hover:bg-orange-700 py-6 text-lg font-bold shadow-sm">
                        <Save className="mr-2 size-5" />
                        Valider le planning
                    </Button>
                </CardContent>
            </Card>

            {/* COLONNE DROITE (2/3) : APERÇU GÉNÉRÉ */}
            <Card className="md:col-span-2 shadow-md min-h-[500px]">
                <CardHeader className="flex flex-row items-center justify-between bg-gray-50/50 border-b pb-4">
                    <div>
                        <CardTitle>Calendrier généré</CardTitle>
                        <CardDescription className="mt-1">
                            {isValid(startDate) && isValid(endDate)
                                ? `Du ${format(startDate, 'dd MMMM yyyy', { locale: fr })} au ${format(endDate, 'dd MMMM yyyy', { locale: fr })}`
                                : "Dates invalides"}
                        </CardDescription>
                    </div>
                    <Badge variant="secondary" className="text-base px-4 py-1.5 bg-white border shadow-sm">
                        {generatedTrainings.length} Séances
                    </Badge>
                </CardHeader>
                <CardContent className="pt-6">
                    {generatedTrainings.length === 0 ? (
                        <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border-2 border-dashed mx-4">
                            <CalendarIcon className="size-16 mx-auto mb-4 opacity-20" />
                            <h3 className="text-lg font-medium text-gray-900">Aucun entraînement</h3>
                            <p className="max-w-xs mx-auto mt-2">
                                Vérifiez que vous avez coché des jours (Lundi, Mardi...) et sélectionné une période valide.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 max-h-[800px] overflow-y-auto pr-2">
                            {generatedTrainings.map((date, index) => {
                                const dateStr = format(date, 'yyyy-MM-dd');
                                const training = trainings.find(t => t.date === dateStr);
                                const isPast = isBefore(date, startOfDay(new Date()));
                                const isToday = isSameDay(date, new Date());
                                const hasExercises = training?.exercises && training.exercises.length > 0;

                                return (
                                    <div
                                        key={index}
                                        className={`flex flex-col p-3 rounded-lg border transition-all ${
                                            isToday
                                                ? 'bg-orange-50 border-orange-300 ring-1 ring-orange-200 shadow-md'
                                                : 'bg-white hover:border-orange-200 hover:shadow-sm'
                                        } ${isPast ? 'bg-gray-50' : ''}`}
                                    >
                                        <div className="flex items-center gap-3 mb-2 border-b border-dashed pb-2">
                                            <div className={`flex flex-col items-center justify-center w-10 h-10 rounded-lg font-bold text-xs ${
                                                isToday ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                <span>{format(date, 'd')}</span>
                                                <span className="uppercase text-[10px]">{format(date, 'MMM', { locale: fr })}</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`font-semibold text-sm truncate ${isToday ? 'text-orange-900' : 'text-gray-900'}`}>
                                                    {format(date, 'EEEE', { locale: fr })}
                                                </p>
                                                {training?.startTime && training?.endTime ? (
                                                    <div className="flex items-center text-xs text-blue-600 font-medium">
                                                        <Clock className="size-3 mr-1" />
                                                        {training.startTime} - {training.endTime}
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-gray-500">Séance #{index + 1}</p>
                                                )}
                                            </div>
                                        </div>

                                        {/* LISTE DES EXERCICES */}
                                        <div className="flex-1 space-y-1.5 min-h-[50px]">
                                            {hasExercises ? (
                                                training!.exercises.map((exId, idx) => {
                                                    const ex = exercises.find(e => e.id === exId);
                                                    if (!ex) return null;
                                                    return (
                                                        <div key={idx} className="flex items-center gap-2 text-xs bg-white/50 p-1.5 rounded border border-gray-100">
                                                            <div className={`w-2 h-2 rounded-full ${CATEGORY_COLORS[ex.category] || 'bg-gray-300'}`} />
                                                            <span className="truncate flex-1 font-medium text-gray-700">{ex.name}</span>
                                                            <span className="text-[10px] text-gray-500 font-bold bg-gray-100 px-1 rounded">{ex.duration}'</span>
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                <div className="flex flex-col items-center justify-center h-full text-gray-400 py-2">
                                                    <span className="text-xs italic">Programme non défini</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-auto pt-2 border-t border-dashed flex justify-between items-center">
                                            {isToday && <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">Aujourd'hui</span>}
                                            {training ? (
                                                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-[10px] px-2 h-5 ml-auto">
                                                    Enregistré
                                                </Badge>
                                            ) : (
                                                <span className="text-[10px] text-gray-400 ml-auto italic">Planifié</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}