import { useState, useEffect } from 'react';
import { AttendanceTracker } from './components/AttendanceTracker';
import { PlayerManagement } from './components/PlayerManagement';
import { AttendanceStats } from './components/AttendanceStats';
import { TrainingSchedule } from './components/TrainingSchedule';
import { MatchManagement } from './components/MatchManagement';
import { ExerciseManagement } from './components/ExerciseManagement';
import { TrainingPlanner } from './components/TrainingPlanner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Users, Calendar, BarChart3, CalendarClock, Trophy, Clipboard, ClipboardList, Settings } from 'lucide-react';
import { isBefore, parseISO, startOfDay, addDays } from 'date-fns';
import { TeamGenerator } from './components/TeamGenerator';
import { DataManagement } from "./components/DataManagement";

// --- INTERFACES ---

export interface Player {
    id: string;
    name: string;
    number: number;
    position: string;
    role?: string;
    rating?: number; // (1, 2 ou 3)
}

export interface Training {
    id: string;
    date: string;
    attendees: string[];
    exercises: string[];
    startTime?: string;
    endTime?: string;
    assignedMaterial?: string[];
    assignedGoals?: string[];
    isCancelled?: boolean;
    teams?: Player[][];
}

export interface RecurringSchedule {
    days: number[];
    startDate: string;
    endDate: string;
}

export interface Match {
    id: string;
    date: string;
    time: string;
    opponent: string;
    location: string;
    isHome: boolean;
    convokedPlayers?: string[]; // Liste des IDs des joueurs
    rdvTime?: string;           // Heure de RDV (ex: 13:00)
    rdvLocation?: string;       // Lieu de RDV (ex: Parking du stade)
    scoreTeam?: number;      // Buts marqués par nous
    scoreOpponent?: number;  // Buts marqués par eux
    scorers?: string[];      // Liste des IDs des buteurs
}

export interface Exercise {
    id: string;
    name: string;
    description: string;
    duration: number;
    category: string;
}

const STORAGE_KEYS = {
    players: 'coachAppPlayers',
    trainings: 'coachAppTrainings',
    schedule: 'coachAppSchedule',
    matches: 'coachAppMatches',
    exercises: 'coachAppExercises',
};

const getNextValidDate = (schedule: RecurringSchedule): Date => {
    const today = startOfDay(new Date());
    const start = schedule.startDate ? parseISO(schedule.startDate) : today;
    if (isBefore(today, start)) return start;
    let current = today;
    let count = 0;
    while (count < 14) {
        if (schedule.days.includes(current.getDay())) {
            return current;
        }
        current = addDays(current, 1);
        count++;
    }
    return today;
};

export default function App() {
    // --- STATE MANAGEMENT ---

    const [players, setPlayers] = useState<Player[]>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.players);
        return savedData ? JSON.parse(savedData) : [];
    });

    const [trainings, setTrainings] = useState<Training[]>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.trainings);
        return savedData ? JSON.parse(savedData) : [];
    });

    const [recurringSchedule, setRecurringSchedule] = useState<RecurringSchedule>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.schedule);
        return savedData ? JSON.parse(savedData) : {
            days: [2, 4],
            startDate: '2025-01-01',
            endDate: '2025-06-30'
        };
    });

    const [matches, setMatches] = useState<Match[]>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.matches);
        return savedData ? JSON.parse(savedData) : [];
    });

    const [exercises, setExercises] = useState<Exercise[]>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.exercises);
        return savedData ? JSON.parse(savedData) : [];
    });

    const [currentDate, setCurrentDate] = useState<Date>(() => getNextValidDate(recurringSchedule));

    // --- EFFECTS (Persistence) ---

    useEffect(() => { localStorage.setItem(STORAGE_KEYS.players, JSON.stringify(players)); }, [players]);
    useEffect(() => { localStorage.setItem(STORAGE_KEYS.trainings, JSON.stringify(trainings)); }, [trainings]);
    useEffect(() => { localStorage.setItem(STORAGE_KEYS.schedule, JSON.stringify(recurringSchedule)); }, [recurringSchedule]);
    useEffect(() => { localStorage.setItem(STORAGE_KEYS.matches, JSON.stringify(matches)); }, [matches]);
    useEffect(() => { localStorage.setItem(STORAGE_KEYS.exercises, JSON.stringify(exercises)); }, [exercises]);

    // --- HANDLERS ---

    const addPlayer = (player: Omit<Player, 'id'>) => setPlayers([...players, { ...player, id: Date.now().toString() }]);

    const deletePlayer = (id: string) => {
        setPlayers(players.filter(p => p.id !== id));
        setTrainings(trainings.map(t => ({ ...t, attendees: t.attendees.filter(pid => pid !== id) })));
    };

    const updatePlayer = (id: string, updates: Partial<Player>) => setPlayers(players.map(p => p.id === id ? { ...p, ...updates } : p));

    const saveTraining = (date: string, attendees: string[], assignedMaterial: string[] = [], assignedGoals: string[] = []) => {
        const existingTraining = trainings.find(t => t.date === date);
        if (existingTraining) {
            setTrainings(trainings.map(t => t.date === date ? { ...t, attendees, assignedMaterial, assignedGoals } : t));
        } else {
            setTrainings([...trainings, { id: Date.now().toString(), date, attendees, exercises: [], assignedMaterial, assignedGoals }]);
        }
    };

    const toggleTrainingCancellation = (date: string) => {
        const existing = trainings.find(t => t.date === date);
        if (existing) {
            setTrainings(trainings.map(t =>
                t.date === date ? { ...t, isCancelled: !t.isCancelled } : t
            ));
        } else {
            setTrainings([...trainings, {
                id: Date.now().toString(),
                date,
                attendees: [],
                exercises: [],
                isCancelled: true
            }]);
        }
    };

    const saveTrainingProgram = (date: string, exercises: string[], startTime: string, endTime: string) => {
        const existing = trainings.find(t => t.date === date);
        if (existing) {
            setTrainings(trainings.map(t => t.date === date ? { ...t, exercises, startTime, endTime } : t));
        } else {
            setTrainings([...trainings, {
                id: Date.now().toString(),
                date,
                attendees: [],
                exercises,
                startTime,
                endTime
            }]);
        }
    };

    const saveTrainingTeams = (date: string, teams: Player[][]) => {
        const existing = trainings.find(t => t.date === date);
        if (existing) {
            setTrainings(trainings.map(t => t.date === date ? { ...t, teams } : t));
        } else {
            setTrainings([...trainings, {
                id: Date.now().toString(),
                date,
                attendees: [],
                exercises: [],
                teams
            }]);
        }
    };

    const updateRecurringSchedule = (schedule: RecurringSchedule) => setRecurringSchedule(schedule);

    const addMatch = (match: Omit<Match, 'id'>) => setMatches([...matches, { ...match, id: Date.now().toString() }]);
    const addMatches = (newMatches: Match[]) => { setMatches([...matches, ...newMatches]); };
    const deleteMatch = (id: string) => setMatches(matches.filter(m => m.id !== id));
    const updateMatch = (id: string, updates: Partial<Match>) => setMatches(matches.map(m => m.id === id ? { ...m, ...updates } : m));

    const addExercise = (exercise: Omit<Exercise, 'id'>) => setExercises([...exercises, { ...exercise, id: Date.now().toString() }]);
    const deleteExercise = (id: string) => setExercises(exercises.filter(e => e.id !== id));
    const updateExercise = (id: string, updates: Partial<Exercise>) => setExercises(exercises.map(e => e.id === id ? { ...e, ...updates } : e));

    const importData = (data: any) => {
        if (data.players) setPlayers(data.players);
        if (data.trainings) setTrainings(data.trainings);
        if (data.schedule) setRecurringSchedule(data.schedule);
        if (data.matches) setMatches(data.matches);
        if (data.exercises) setExercises(data.exercises);
    };


    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
            <div className="container mx-auto p-4 md:p-8 max-w-6xl">
                <div className="mb-8 flex items-center justify-between gap-6">
                    <div className="flex-1">
                        <h1 className="text-orange-800 mb-2">Gestion des Entraînements</h1>
                        <p className="text-gray-600">Suivez la présence de votre équipe de football</p>
                    </div>
                    <div>
                        <h2 className="text-5xl font-bold text-orange-700 whitespace-nowrap uppercase hidden md:block">
                            RACING CLUB LAUSANNE
                        </h2>
                    </div>
                    <div className="flex items-center justify-center w-24 h-24 rounded-lg border-2 border-orange-300 bg-white p-1 overflow-hidden shadow-sm">
                        <img
                            src="/logoracing.png"
                            alt="Logo Club"
                            className="w-full h-full object-contain"
                        />
                    </div>
                </div>

                <Tabs defaultValue="attendance" className="w-full">

                    {/* MENU DE NAVIGATION MODIFIÉ */}
                    <TabsList className="flex w-full overflow-x-auto rounded-lg bg-muted p-1 pb-1">
                        <TabsTrigger value="attendance" className="flex items-center gap-2 min-w-fit px-4">
                            <Calendar className="size-4" />
                            <span className="hidden sm:inline">Présence</span>
                        </TabsTrigger>

                        {/* ÉQUIPES déplacé ici */}
                        <TabsTrigger value="teams" className="flex items-center gap-2 min-w-fit px-4">
                            <Users className="size-4" />
                            <span className="hidden sm:inline">Équipes</span>
                        </TabsTrigger>

                        <TabsTrigger value="schedule" className="flex items-center gap-2 min-w-fit px-4">
                            <CalendarClock className="size-4" />
                            <span className="hidden sm:inline">Planning</span>
                        </TabsTrigger>

                        <TabsTrigger value="planner" className="flex items-center gap-2 min-w-fit px-4">
                            <ClipboardList className="size-4" />
                            <span className="hidden sm:inline">Programme</span>
                        </TabsTrigger>

                        <TabsTrigger value="matches" className="flex items-center gap-2 min-w-fit px-4">
                            <Trophy className="size-4" />
                            <span className="hidden sm:inline">Matchs</span>
                        </TabsTrigger>

                        <TabsTrigger value="exercises" className="flex items-center gap-2 min-w-fit px-4">
                            <Clipboard className="size-4" />
                            <span className="hidden sm:inline">Exercices</span>
                        </TabsTrigger>

                        <TabsTrigger value="players" className="flex items-center gap-2 min-w-fit px-4">
                            <Users className="size-4" />
                            <span className="hidden sm:inline">Joueurs</span>
                        </TabsTrigger>

                        <TabsTrigger value="stats" className="flex items-center gap-2 min-w-fit px-4">
                            <BarChart3 className="size-4" />
                            <span className="hidden sm:inline">Stats</span>
                        </TabsTrigger>

                        <TabsTrigger value="settings" className="flex items-center gap-2 min-w-fit px-4">
                            <Settings className="size-4" />
                            <span className="hidden sm:inline">Réglages</span>
                        </TabsTrigger>
                    </TabsList>

                    {/* CONTENU DES ONGLETS */}

                    <TabsContent value="attendance">
                        <AttendanceTracker
                            players={players}
                            trainings={trainings}
                            recurringSchedule={recurringSchedule}
                            onSaveTraining={saveTraining}
                            selectedDate={currentDate}
                            onDateChange={setCurrentDate}
                            onCancelTraining={toggleTrainingCancellation}
                        />
                    </TabsContent>

                    <TabsContent value="teams">
                        <TeamGenerator
                            players={players}
                            trainings={trainings}
                            selectedDate={currentDate}
                            onSaveTeams={saveTrainingTeams}
                        />
                    </TabsContent>

                    <TabsContent value="schedule">
                        <TrainingSchedule
                            recurringSchedule={recurringSchedule}
                            trainings={trainings}
                            exercises={exercises}
                            onUpdateSchedule={updateRecurringSchedule}
                        />
                    </TabsContent>

                    <TabsContent value="planner">
                        <TrainingPlanner
                            exercises={exercises}
                            trainings={trainings}
                            recurringSchedule={recurringSchedule}
                            onSaveTrainingProgram={saveTrainingProgram}
                            selectedDate={currentDate}
                            onDateChange={setCurrentDate}
                        />
                    </TabsContent>

                    <TabsContent value="matches">
                        <MatchManagement
                            matches={matches}
                            players={players}
                            onAddMatch={addMatch}
                            onAddMatches={addMatches}
                            onDeleteMatch={deleteMatch}
                            onUpdateMatch={updateMatch}
                        />
                    </TabsContent>

                    <TabsContent value="exercises">
                        <ExerciseManagement
                            exercises={exercises}
                            onAddExercise={addExercise}
                            onDeleteExercise={deleteExercise}
                            onUpdateExercise={updateExercise}
                        />
                    </TabsContent>

                    <TabsContent value="players">
                        <PlayerManagement
                            players={players}
                            onAddPlayer={addPlayer}
                            onDeletePlayer={deletePlayer}
                            onUpdatePlayer={updatePlayer}
                        />
                    </TabsContent>

                    <TabsContent value="stats">
                        <AttendanceStats
                            players={players}
                            trainings={trainings}
                            matches={matches}
                        />
                    </TabsContent>

                    <TabsContent value="settings">
                        <div className="max-w-2xl mx-auto">
                            <DataManagement
                                players={players}
                                trainings={trainings}
                                schedule={recurringSchedule}
                                matches={matches}
                                exercises={exercises}
                                onImportData={importData}
                            />
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}