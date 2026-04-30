import { useState, useEffect } from 'react';
import { AttendanceTracker }  from './components/attendance/AttendanceTracker';
import { PlayerManagement }   from './components/players/PlayerManagement';
import { AttendanceStats }    from './components/attendance/AttendanceStats';
import { TrainingSchedule }   from './components/training/TrainingSchedule';
import { MatchManagement }    from './components/matches/MatchManagement';
import { ExerciseManagement } from './components/training/ExerciseManagement';
import { TrainingPlanner }    from './components/training/TrainingPlanner';
import { TeamGenerator }      from './components/training/TeamGenerator';
import { DataManagement }     from './components/settings/DataManagement';
import { Sidebar, TabId }     from './components/layout/Sidebar';
import { Header }             from './components/layout/Header';
import { isBefore, parseISO, startOfDay, addDays } from 'date-fns';
import { Player, Training, Match, Exercise, Injury, RecurringSchedule } from './types';
import { STORAGE_KEYS } from './constants';
import { DEFAULT_TRAINING_DAYS, DEFAULT_SEASON_START, DEFAULT_SEASON_END } from './config';

// ----------------------------------------------------------------

const getNextValidDate = (schedule: RecurringSchedule): Date => {
    const today = startOfDay(new Date());
    const start = schedule.startDate ? parseISO(schedule.startDate) : today;
    if (isBefore(today, start)) return start;
    let current = today;
    let count = 0;
    while (count < 14) {
        if (schedule.days.includes(current.getDay())) return current;
        current = addDays(current, 1);
        count++;
    }
    return today;
};

// ----------------------------------------------------------------

export default function App() {

    // --- DARK MODE ---
    const [isDark, setIsDark] = useState<boolean>(() =>
        localStorage.getItem('rcl-theme') === 'dark'
    );

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('rcl-theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('rcl-theme', 'light');
        }
    }, [isDark]);

    // --- SIDEBAR ---
    const [activeTab, setActiveTab]       = useState<TabId>('attendance');
    const [sidebarOpen, setSidebarOpen]   = useState(() => window.innerWidth >= 768);

    // --- DATA STATE ---

    const [players, setPlayers] = useState<Player[]>(() => {
        const d = localStorage.getItem(STORAGE_KEYS.players);
        return d ? JSON.parse(d) : [];
    });

    const [trainings, setTrainings] = useState<Training[]>(() => {
        const d = localStorage.getItem(STORAGE_KEYS.trainings);
        return d ? JSON.parse(d) : [];
    });

    const [recurringSchedule, setRecurringSchedule] = useState<RecurringSchedule>(() => {
        const d = localStorage.getItem(STORAGE_KEYS.schedule);
        return d ? JSON.parse(d) : {
            days: DEFAULT_TRAINING_DAYS,
            startDate: DEFAULT_SEASON_START,
            endDate: DEFAULT_SEASON_END,
        };
    });

    const [matches, setMatches] = useState<Match[]>(() => {
        const d = localStorage.getItem(STORAGE_KEYS.matches);
        return d ? JSON.parse(d) : [];
    });

    const [exercises, setExercises] = useState<Exercise[]>(() => {
        const d = localStorage.getItem(STORAGE_KEYS.exercises);
        return d ? JSON.parse(d) : [];
    });

    const [injuries, setInjuries] = useState<Injury[]>(() => {
        const d = localStorage.getItem(STORAGE_KEYS.injuries);
        return d ? JSON.parse(d) : [];
    });

    const [currentDate, setCurrentDate] = useState<Date>(() =>
        getNextValidDate(recurringSchedule)
    );

    // --- PERSISTENCE ---

    useEffect(() => { localStorage.setItem(STORAGE_KEYS.players,   JSON.stringify(players));           }, [players]);
    useEffect(() => { localStorage.setItem(STORAGE_KEYS.trainings,  JSON.stringify(trainings));         }, [trainings]);
    useEffect(() => { localStorage.setItem(STORAGE_KEYS.schedule,   JSON.stringify(recurringSchedule)); }, [recurringSchedule]);
    useEffect(() => { localStorage.setItem(STORAGE_KEYS.matches,    JSON.stringify(matches));           }, [matches]);
    useEffect(() => { localStorage.setItem(STORAGE_KEYS.exercises,  JSON.stringify(exercises));         }, [exercises]);
    useEffect(() => { localStorage.setItem(STORAGE_KEYS.injuries,   JSON.stringify(injuries));          }, [injuries]);

    // --- HANDLERS ---

    const addPlayer    = (player: Omit<Player, 'id'>) => setPlayers([...players, { ...player, id: Date.now().toString() }]);
    const updatePlayer = (id: string, updates: Partial<Player>) => setPlayers(players.map(p => p.id === id ? { ...p, ...updates } : p));
    const deletePlayer = (id: string) => {
        setPlayers(players.filter(p => p.id !== id));
        setTrainings(trainings.map(t => ({ ...t, attendees: t.attendees.filter(pid => pid !== id) })));
    };

    const saveTraining = (date: string, attendees: string[], assignedMaterial: string[] = [], assignedGoals: string[] = []) => {
        const existing = trainings.find(t => t.date === date);
        if (existing) {
            setTrainings(trainings.map(t => t.date === date ? { ...t, attendees, assignedMaterial, assignedGoals } : t));
        } else {
            setTrainings([...trainings, { id: Date.now().toString(), date, attendees, exercises: [], assignedMaterial, assignedGoals }]);
        }
    };

    const toggleTrainingCancellation = (date: string) => {
        const existing = trainings.find(t => t.date === date);
        if (existing) {
            setTrainings(trainings.map(t => t.date === date ? { ...t, isCancelled: !t.isCancelled } : t));
        } else {
            setTrainings([...trainings, { id: Date.now().toString(), date, attendees: [], exercises: [], isCancelled: true }]);
        }
    };

    const saveTrainingProgram = (date: string, trainingExercises: string[], startTime: string, endTime: string) => {
        const existing = trainings.find(t => t.date === date);
        if (existing) {
            setTrainings(trainings.map(t => t.date === date ? { ...t, exercises: trainingExercises, startTime, endTime } : t));
        } else {
            setTrainings([...trainings, { id: Date.now().toString(), date, attendees: [], exercises: trainingExercises, startTime, endTime }]);
        }
    };

    const saveTrainingTeams = (date: string, teams: Player[][]) => {
        const existing = trainings.find(t => t.date === date);
        if (existing) {
            setTrainings(trainings.map(t => t.date === date ? { ...t, teams } : t));
        } else {
            setTrainings([...trainings, { id: Date.now().toString(), date, attendees: [], exercises: [], teams }]);
        }
    };

    const updateRecurringSchedule = (schedule: RecurringSchedule) => setRecurringSchedule(schedule);

    const addMatch             = (match: Omit<Match, 'id'>) => setMatches([...matches, { ...match, id: Date.now().toString() }]);
    const addMatches           = (newMatches: Match[]) => setMatches([...matches, ...newMatches]);
    const deleteMatch          = (id: string) => setMatches(matches.filter(m => m.id !== id));
    const updateMatch          = (id: string, updates: Partial<Match>) => setMatches(matches.map(m => m.id === id ? { ...m, ...updates } : m));
    const toggleMatchCancellation = (id: string) => setMatches(matches.map(m => m.id === id ? { ...m, isCancelled: !m.isCancelled } : m));

    const addInjury    = (injury: Omit<Injury, 'id'>) => setInjuries([...injuries, { ...injury, id: Date.now().toString() }]);
    const deleteInjury = (id: string) => setInjuries(injuries.filter(i => i.id !== id));

    const addExercise    = (exercise: Omit<Exercise, 'id'>) => setExercises([...exercises, { ...exercise, id: Date.now().toString() }]);
    const deleteExercise = (id: string) => setExercises(exercises.filter(e => e.id !== id));
    const updateExercise = (id: string, updates: Partial<Exercise>) => setExercises(exercises.map(e => e.id === id ? { ...e, ...updates } : e));

    const importData = (data: any) => {
        if (data.players)   setPlayers(data.players);
        if (data.trainings) setTrainings(data.trainings);
        if (data.schedule)  setRecurringSchedule(data.schedule);
        if (data.matches)   setMatches(data.matches);
        if (data.exercises) setExercises(data.exercises);
    };

    // --- RENDER ACTIVE PANEL ---

    const renderContent = () => {
        switch (activeTab) {
            case 'attendance':
                return (
                    <AttendanceTracker
                        players={players}
                        trainings={trainings}
                        recurringSchedule={recurringSchedule}
                        onSaveTraining={saveTraining}
                        selectedDate={currentDate}
                        onDateChange={setCurrentDate}
                        onCancelTraining={toggleTrainingCancellation}
                        injuries={injuries}
                    />
                );
            case 'teams':
                return (
                    <TeamGenerator
                        players={players}
                        trainings={trainings}
                        selectedDate={currentDate}
                        onSaveTeams={saveTrainingTeams}
                    />
                );
            case 'schedule':
                return (
                    <TrainingSchedule
                        recurringSchedule={recurringSchedule}
                        trainings={trainings}
                        exercises={exercises}
                        onUpdateSchedule={updateRecurringSchedule}
                    />
                );
            case 'planner':
                return (
                    <TrainingPlanner
                        exercises={exercises}
                        trainings={trainings}
                        recurringSchedule={recurringSchedule}
                        onSaveTrainingProgram={saveTrainingProgram}
                        selectedDate={currentDate}
                        onDateChange={setCurrentDate}
                    />
                );
            case 'matches':
                return (
                    <MatchManagement
                        matches={matches}
                        players={players}
                        onAddMatch={addMatch}
                        onAddMatches={addMatches}
                        onDeleteMatch={deleteMatch}
                        onUpdateMatch={updateMatch}
                        onCancelMatch={toggleMatchCancellation}
                    />
                );
            case 'exercises':
                return (
                    <ExerciseManagement
                        exercises={exercises}
                        onAddExercise={addExercise}
                        onDeleteExercise={deleteExercise}
                        onUpdateExercise={updateExercise}
                    />
                );
            case 'players':
                return (
                    <PlayerManagement
                        players={players}
                        onAddPlayer={addPlayer}
                        onDeletePlayer={deletePlayer}
                        onUpdatePlayer={updatePlayer}
                        injuries={injuries}
                        onAddInjury={addInjury}
                        onDeleteInjury={deleteInjury}
                    />
                );
            case 'stats':
                return (
                    <AttendanceStats
                        players={players}
                        trainings={trainings}
                        matches={matches}
                        recurringSchedule={recurringSchedule}
                        injuries={injuries}
                    />
                );
            case 'settings':
                return (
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
                );
        }
    };

    // ----------------------------------------------------------------
    // LAYOUT : sidebar fixe + zone principale (header + contenu)
    // ----------------------------------------------------------------

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }} className="bg-background text-foreground">

            {/* ---- Sidebar fixe ---- */}
            <Sidebar
                activeTab={activeTab}
                onTabChange={setActiveTab}
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* ---- Colonne droite ---- */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                height: '100vh',
                overflow: 'hidden',
                marginLeft: sidebarOpen ? '220px' : '0',
                transition: 'margin-left 0.3s ease',
            }}>

                {/* Header fixe en haut */}
                <div style={{ flexShrink: 0 }}>
                    <Header
                        isDark={isDark}
                        onToggleDark={() => setIsDark(d => !d)}
                        onMenuOpen={() => setSidebarOpen(prev => !prev)}
                    />
                </div>

                {/* Contenu scrollable */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                    {renderContent()}
                </div>
            </div>
        </div>
    );
}
