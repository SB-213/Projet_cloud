import { useState, useEffect } from 'react';
import { AttendanceTracker } from './components/AttendanceTracker';
import { PlayerManagement } from './components/PlayerManagement';
import { AttendanceStats } from './components/AttendanceStats';
import { TrainingSchedule } from './components/TrainingSchedule';
import { MatchManagement } from './components/MatchManagement';
import { ExerciseManagement } from './components/ExerciseManagement';
import { TrainingPlanner } from './components/TrainingPlanner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Users, Calendar, BarChart3, CalendarClock, Trophy, Clipboard, ClipboardList } from 'lucide-react';

export interface Player {
  id: string;
  name: string;
  number: number;
  position: string;
}

export interface Training {
  id: string;
  date: string;
  attendees: string[]; // player IDs
  exercises: string[]; // exercise IDs
  startTime?: string; // heure de début (HH:mm)
  endTime?: string; // heure de fin (HH:mm)
}

export interface RecurringSchedule {
  days: number[]; // 0 = dimanche, 1 = lundi, etc.
  startDate: string;
}

export interface Match {
  id: string;
  date: string;
  time: string;
  opponent: string;
  location: string;
  isHome: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  duration: number; // en minutes
  category: string;
}

// ... (tes interfaces)

// --- CLÉS DE SAUVEGARDE ---
// On définit des noms pour notre sauvegarde
const STORAGE_KEYS = {
    players: 'coachAppPlayers',
    trainings: 'coachAppTrainings',
    schedule: 'coachAppSchedule',
    matches: 'coachAppMatches',
    exercises: 'coachAppExercises',
};

export default function App() {
// ...

    const [players, setPlayers] = useState<Player[]>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.players);
        if (savedData) {
            return JSON.parse(savedData);
        }
        // Si rien n'est sauvegardé, on utilise les données par défaut
        return [
            { id: '1', name: 'Thomas Martin', number: 1, position: 'Gardien' },
            { id: '2', name: 'Lucas Dubois', number: 4, position: 'Défenseur' },
            { id: '3', name: 'Antoine Bernard', number: 7, position: 'Milieu' },
            { id: '4', name: 'Pierre Petit', number: 9, position: 'Attaquant' },
            { id: '5', name: 'Marc Durand', number: 10, position: 'Attaquant' },
        ];
    });

    const [trainings, setTrainings] = useState<Training[]>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.trainings);
        return savedData ? JSON.parse(savedData) : [
            { id: '1', date: '2025-11-08', attendees: ['1', '2', '3', '4'], exercises: [], startTime: '18:00', endTime: '19:30' },
            { id: '2', date: '2025-11-10', attendees: ['1', '2', '3', '5'], exercises: [], startTime: '18:00', endTime: '19:30' },
        ];
    });

    const [recurringSchedule, setRecurringSchedule] = useState<RecurringSchedule>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.schedule);
        return savedData ? JSON.parse(savedData) : {
            days: [2, 4], // Mardi et Jeudi par défaut
            startDate: '2025-11-01',
        };
    });

    const [matches, setMatches] = useState<Match[]>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.matches);
        return savedData ? JSON.parse(savedData) : [
            { id: '1', date: '2025-11-16', time: '15:00', opponent: 'FC Lyon', location: 'Stade Municipal', isHome: true },
        ];
    });

    const [exercises, setExercises] = useState<Exercise[]>(() => {
        const savedData = localStorage.getItem(STORAGE_KEYS.exercises);
        return savedData ? JSON.parse(savedData) : [
            { id: '1', name: 'Échauffement', description: 'Tour de terrain + étirements', duration: 15, category: 'Échauffement' },
            { id: '2', name: 'Passes courtes', description: 'Exercice de passes en triangle', duration: 20, category: 'Technique' },
            { id: '3', name: 'Jeu réduit', description: '5 contre 5 sur petit terrain', duration: 25, category: 'Tactique' },
        ];
    });

    // --- AJOUT DES useEffect ---
    // Ces 'hooks' vont s'exécuter à CHAQUE fois qu'une donnée change,
    // pour la sauvegarder immédiatement dans le localStorage.

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.players, JSON.stringify(players));
    }, [players]); // Se déclenche quand 'players' change

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.trainings, JSON.stringify(trainings));
    }, [trainings]); // Se déclenche quand 'trainings' change

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.schedule, JSON.stringify(recurringSchedule));
    }, [recurringSchedule]); // Se déclenche quand 'recurringSchedule' change

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.matches, JSON.stringify(matches));
    }, [matches]); // Se déclenche quand 'matches' change

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.exercises, JSON.stringify(exercises));
    }, [exercises]); // Se déclenche quand 'exercises' change




  const addPlayer = (player: Omit<Player, 'id'>) => {
    const newPlayer = {
      ...player,
      id: Date.now().toString(),
    };
    setPlayers([...players, newPlayer]);
  };

  const deletePlayer = (id: string) => {
    setPlayers(players.filter(p => p.id !== id));
    // Remove player from all training attendances
    setTrainings(trainings.map(t => ({
      ...t,
      attendees: t.attendees.filter(playerId => playerId !== id)
    })));
  };

  const updatePlayer = (id: string, updates: Partial<Player>) => {
    setPlayers(players.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const saveTraining = (date: string, attendees: string[]) => {
    const existingTraining = trainings.find(t => t.date === date);
    
    if (existingTraining) {
      setTrainings(trainings.map(t => 
        t.date === date ? { ...t, attendees } : t
      ));
    } else {
      const newTraining: Training = {
        id: Date.now().toString(),
        date,
        attendees,
        exercises: [],
      };
      setTrainings([...trainings, newTraining]);
    }
  };

  const updateTrainingExercises = (date: string, exercises: string[]) => {
    const existingTraining = trainings.find(t => t.date === date);
    
    if (existingTraining) {
      setTrainings(trainings.map(t => 
        t.date === date ? { ...t, exercises } : t
      ));
    } else {
      const newTraining: Training = {
        id: Date.now().toString(),
        date,
        attendees: [],
        exercises,
        startTime: '18:00',
        endTime: '19:30',
      };
      setTrainings([...trainings, newTraining]);
    }
  };

  const updateTrainingTime = (date: string, startTime: string, endTime: string) => {
    const existingTraining = trainings.find(t => t.date === date);
    
    if (existingTraining) {
      setTrainings(trainings.map(t => 
        t.date === date ? { ...t, startTime, endTime } : t
      ));
    } else {
      const newTraining: Training = {
        id: Date.now().toString(),
        date,
        attendees: [],
        exercises: [],
        startTime,
        endTime,
      };
      setTrainings([...trainings, newTraining]);
    }
  };

  const updateRecurringSchedule = (schedule: RecurringSchedule) => {
    setRecurringSchedule(schedule);
  };

  const addMatch = (match: Omit<Match, 'id'>) => {
    const newMatch = {
      ...match,
      id: Date.now().toString(),
    };
    setMatches([...matches, newMatch]);
  };

  const deleteMatch = (id: string) => {
    setMatches(matches.filter(m => m.id !== id));
  };

  const updateMatch = (id: string, updates: Partial<Match>) => {
    setMatches(matches.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const addExercise = (exercise: Omit<Exercise, 'id'>) => {
    const newExercise = {
      ...exercise,
      id: Date.now().toString(),
    };
    setExercises([...exercises, newExercise]);
  };

  const deleteExercise = (id: string) => {
    setExercises(exercises.filter(e => e.id !== id));
  };

  const updateExercise = (id: string, updates: Partial<Exercise>) => {
    setExercises(exercises.map(e => e.id === id ? { ...e, ...updates } : e));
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
                <h2 className="text-5xl font-bold text-orange-700 whitespace-nowrap uppercase">
                    RACING CLUB LAUSANNE
                </h2>
            </div>

            <div className="flex items-center justify-center w-24 h-24 rounded-lg border-2 border-orange-300 bg-white/50 p-2">
                <img
                    src="https://upload.wikimedia.org/wikipedia/fr/3/3c/Association_Suisse_de_Football_Logo.svg
"
                    // Image de secours si le logo ne charge pas
                    onError={(e) => (e.currentTarget.src = 'https://placehold.co/96x96/fef3c7/f97316?text=RCL')}
                />
          </div>
        </div>

        <Tabs defaultValue="attendance" className="w-full">
          <TabsList className="grid w-full grid-cols-7 mb-6">
            <TabsTrigger value="attendance" className="flex items-center gap-2">
              <Calendar className="size-4" />
              <span className="hidden sm:inline">Présence</span>
            </TabsTrigger>
            <TabsTrigger value="schedule" className="flex items-center gap-2">
              <CalendarClock className="size-4" />
              <span className="hidden sm:inline">Planning</span>
            </TabsTrigger>
            <TabsTrigger value="planner" className="flex items-center gap-2">
              <ClipboardList className="size-4" />
              <span className="hidden sm:inline">Programme</span>
            </TabsTrigger>
            <TabsTrigger value="matches" className="flex items-center gap-2">
              <Trophy className="size-4" />
              <span className="hidden sm:inline">Matchs</span>
            </TabsTrigger>
            <TabsTrigger value="exercises" className="flex items-center gap-2">
              <Clipboard className="size-4" />
              <span className="hidden sm:inline">Exercices</span>
            </TabsTrigger>
            <TabsTrigger value="players" className="flex items-center gap-2">
              <Users className="size-4" />
              <span className="hidden sm:inline">Joueurs</span>
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <BarChart3 className="size-4" />
              <span className="hidden sm:inline">Stats</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="attendance">
            <AttendanceTracker
              players={players}
              trainings={trainings}
              recurringSchedule={recurringSchedule}
              onSaveTraining={saveTraining}
            />
          </TabsContent>

          <TabsContent value="schedule">
            <TrainingSchedule
              recurringSchedule={recurringSchedule}
              trainings={trainings}
              onUpdateSchedule={updateRecurringSchedule}
            />
          </TabsContent>

          <TabsContent value="planner">
            <TrainingPlanner
              exercises={exercises}
              trainings={trainings}
              recurringSchedule={recurringSchedule}
              onUpdateTrainingExercises={updateTrainingExercises}
              onUpdateTrainingTime={updateTrainingTime}
            />
          </TabsContent>

          <TabsContent value="matches">
            <MatchManagement
              matches={matches}
              onAddMatch={addMatch}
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
            <AttendanceStats players={players} trainings={trainings} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}