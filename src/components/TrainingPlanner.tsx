import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Calendar } from './ui/calendar';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Alert, AlertDescription } from './ui/alert';
import { 
  CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Plus, 
  Trash2, 
  Save,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { Exercise, Training, RecurringSchedule } from '../App';
import { format, addDays, subDays, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TrainingPlannerProps {
  exercises: Exercise[];
  trainings: Training[];
  recurringSchedule: RecurringSchedule;
  onUpdateTrainingExercises: (date: string, exercises: string[]) => void;
  onUpdateTrainingTime: (date: string, startTime: string, endTime: string) => void;
}

//const MAX_DURATION = 80; // 1h30 en minutes

const CATEGORY_COLORS: Record<string, string> = {
  'Échauffement': 'bg-orange-500',
  'Technique': 'bg-blue-500',
  'Tactique': 'bg-purple-500',
  'Physique': 'bg-red-500',
  'Jeu': 'bg-green-500',
  'Récupération': 'bg-cyan-500',
};

export function TrainingPlanner({ 
  exercises, 
  trainings, 
  recurringSchedule, 
  onUpdateTrainingExercises,
  onUpdateTrainingTime
}: TrainingPlannerProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedExercises, setSelectedExercises] = useState<string[]>([]);
  const [startTime, setStartTime] = useState<string>('08:00');
  const [endTime, setEndTime] = useState<string>('09:30');

  useEffect(() => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const training = trainings.find(t => t.date === dateStr);
    if (training && training.exercises) {
      setSelectedExercises(training.exercises);
    } else {
      setSelectedExercises([]);
    }
  }, [selectedDate, trainings]);

    // --- NOUVELLE LOGIQUE : CALCUL DYNAMIQUE DE LA DURÉE ---
    const maxDuration = useMemo(() => {
        try {
            if (!startTime || !endTime) return 90; // Sécurité

            const [startHours, startMinutes] = startTime.split(':').map(Number);
            const [endHours, endMinutes] = endTime.split(':').map(Number);

            if (isNaN(startHours) || isNaN(startMinutes) || isNaN(endHours) || isNaN(endMinutes)) {
                return 90; // Format invalide
            }

            const totalStartMinutes = (startHours * 60) + startMinutes;
            const totalEndMinutes = (endHours * 60) + endMinutes;

            const duration = totalEndMinutes - totalStartMinutes;

            // On retourne la durée si elle est positive, sinon 0
            return duration > 0 ? duration : 0;
        } catch (e) {
            return 90; // En cas d'erreur, on garde 90 par défaut
        }
    }, [startTime, endTime]); // Se recalcule à chaque changement d'heure

  const getNextTrainingDay = (fromDate: Date): Date | null => {
    if (recurringSchedule.days.length === 0) return null;
    
    for (let i = 1; i <= 7; i++) {
      const checkDate = addDays(fromDate, i);
      if (recurringSchedule.days.includes(checkDate.getDay())) {
        return checkDate;
      }
    }
    return null;
  };

  const getPreviousTrainingDay = (fromDate: Date): Date | null => {
    if (recurringSchedule.days.length === 0) return null;
    
    for (let i = 1; i <= 7; i++) {
      const checkDate = subDays(fromDate, i);
      if (recurringSchedule.days.includes(checkDate.getDay())) {
        return checkDate;
      }
    }
    return null;
  };

  const isTrainingDay = (date: Date) => {
    return recurringSchedule.days.includes(date.getDay());
  };

  const calculateTotalDuration = () => {
    return selectedExercises.reduce((total, exerciseId) => {
      const exercise = exercises.find(e => e.id === exerciseId);
      return total + (exercise?.duration || 0);
    }, 0);
  };

  const totalDuration = calculateTotalDuration();
  const remainingTime = maxDuration - totalDuration;
  const isOverLimit = totalDuration > maxDuration;
  const progressPercentage = Math.min((totalDuration / maxDuration) * 100, 100);

  const canAddExercise = (exercise: Exercise) => {
    return totalDuration + exercise.duration <= maxDuration;
  };

  const toggleExercise = (exerciseId: string) => {
    if (selectedExercises.includes(exerciseId)) {
      setSelectedExercises(selectedExercises.filter(id => id !== exerciseId));
    } else {
      const exercise = exercises.find(e => e.id === exerciseId);
      if (exercise && canAddExercise(exercise)) {
        setSelectedExercises([...selectedExercises, exerciseId]);
      }
    }
  };

  const removeExercise = (exerciseId: string) => {
    setSelectedExercises(selectedExercises.filter(id => id !== exerciseId));
  };

  const handleSave = () => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    onUpdateTrainingExercises(dateStr, selectedExercises);
    onUpdateTrainingTime(dateStr, startTime, endTime);
  };

  const getExerciseById = (id: string) => {
    return exercises.find(e => e.id === id);
  };

  // Grouper les exercices disponibles par catégorie
  const exercisesByCategory = exercises.reduce((acc, exercise) => {
    if (!acc[exercise.category]) {
      acc[exercise.category] = [];
    }
    acc[exercise.category].push(exercise);
    return acc;
  }, {} as Record<string, Exercise[]>);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Programmer un entraînement</CardTitle>
          <CardDescription>Sélectionnez une date et ajoutez des exercices</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Sélection de la date */}
          <div className="space-y-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start">
                  <CalendarIcon className="mr-2 size-4" />
                  {format(selectedDate, 'PPP', { locale: fr })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  locale={fr}
                  modifiers={{
                    trainingDay: (date) => recurringSchedule.days.includes(date.getDay()),
                  }}
                  modifiersStyles={{
                    trainingDay: {
                      fontWeight: 'bold',
                      textDecoration: 'underline',
                    },
                  }}
                />
              </PopoverContent>
            </Popover>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  const prevDay = getPreviousTrainingDay(selectedDate);
                  if (prevDay) setSelectedDate(prevDay);
                }}
              >
                <ChevronLeft className="size-4 mr-1" />
                Précédent
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  const nextDay = getNextTrainingDay(selectedDate);
                  if (nextDay) setSelectedDate(nextDay);
                }}
              >
                Suivant
                <ChevronRight className="size-4 ml-1" />
              </Button>
            </div>

            {isTrainingDay(selectedDate) && (
              <div className="p-2 bg-orange-100 border border-orange-300 rounded-lg text-center text-orange-800 text-sm">
                Jour d'entraînement planifié
              </div>
            )}
          </div>

          {/* Horaires d'entraînement */}
          <div className="space-y-3">
            <Label>Horaires d'entraînement</Label>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="startTime" className="text-sm text-gray-600">
                  Début
                </Label>
                <div className="flex items-center gap-2">
                  <Clock className="size-4 text-gray-500" />
                  <Input
                    id="startTime"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime" className="text-sm text-gray-600">
                  Fin
                </Label>
                <div className="flex items-center gap-2">
                  <Clock className="size-4 text-gray-500" />
                  <Input
                    id="endTime"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Durée totale */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Durée totale</span>
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-gray-500" />
                <span className={isOverLimit ? 'text-red-600' : 'text-green-600'}>
                  {totalDuration} / {maxDuration} min
                </span>
              </div>
            </div>
            <Progress 
              value={progressPercentage} 
              className={isOverLimit ? '[&>div]:bg-red-600' : ''} 
            />
            {!isOverLimit && remainingTime > 0 && (
              <p className="text-sm text-gray-500">
                Temps restant : {remainingTime} minutes
              </p>
            )}
            {isOverLimit && (
              <Alert variant="destructive">
                <AlertTriangle className="size-4" />
                <AlertDescription>
                  Durée dépassée de {totalDuration - maxDuration} minutes !
                </AlertDescription>
              </Alert>
            )}
            {startTime && endTime && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <p className="text-sm text-orange-800">
                  <Clock className="size-4 inline mr-1" />
                  Entraînement : {startTime} - {endTime}
                </p>
              </div>
            )}
          </div>

          {/* Exercices sélectionnés */}
          <div>
            <h3 className="mb-3 flex items-center justify-between">
              <span>Programme de la séance</span>
              <Badge variant="outline">{selectedExercises.length} exercices</Badge>
            </h3>
            {selectedExercises.length === 0 ? (
              <p className="text-gray-500 text-center py-8 text-sm">
                Aucun exercice ajouté. Sélectionnez des exercices ci-contre.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedExercises.map((exerciseId, index) => {
                  const exercise = getExerciseById(exerciseId);
                  if (!exercise) return null;
                  
                  return (
                    <div
                      key={exerciseId}
                      className="flex items-start gap-3 p-3 border rounded-lg bg-white"
                    >
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-orange-600 text-white text-sm">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="truncate">{exercise.name}</span>
                          <Badge className={`${CATEGORY_COLORS[exercise.category]} text-xs`}>
                            {exercise.duration} min
                          </Badge>
                        </div>
                        {exercise.description && (
                          <p className="text-sm text-gray-600 truncate">{exercise.description}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeExercise(exerciseId)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Button 
            onClick={handleSave} 
            className="w-full bg-orange-600 hover:bg-orange-700"
            disabled={isOverLimit}
          >
            <Save className="mr-2 size-4" />
            Enregistrer le programme
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Exercices disponibles</CardTitle>
          <CardDescription>Ajoutez des exercices à votre séance</CardDescription>
        </CardHeader>
        <CardContent>
          {exercises.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Plus className="size-12 mx-auto mb-4 opacity-50" />
              <p>Aucun exercice disponible</p>
              <p className="text-sm">Créez des exercices dans l'onglet "Exercices"</p>
            </div>
          ) : (
            <div className="space-y-6 max-h-[600px] overflow-y-auto">
              {Object.entries(exercisesByCategory).map(([category, categoryExercises]) => (
                <div key={category}>
                  <Badge className={`${CATEGORY_COLORS[category]} mb-3`}>
                    {category}
                  </Badge>
                  <div className="space-y-2">
                    {categoryExercises.map((exercise) => {
                      const isSelected = selectedExercises.includes(exercise.id);
                      const canAdd = canAddExercise(exercise);
                      const isDisabled = !isSelected && !canAdd;

                      return (
                        <button
                          key={exercise.id}
                          onClick={() => toggleExercise(exercise.id)}
                          disabled={isDisabled}
                          className={`w-full text-left p-3 border rounded-lg transition-all ${
                            isSelected
                              ? 'bg-orange-50 border-orange-300'
                              : isDisabled
                              ? 'bg-gray-50 opacity-50 cursor-not-allowed'
                              : 'bg-white hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="truncate">{exercise.name}</span>
                                {isSelected && (
                                  <CheckCircle2 className="size-4 text-orange-600 flex-shrink-0" />
                                )}
                              </div>
                              {exercise.description && (
                                <p className="text-sm text-gray-600 truncate">{exercise.description}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-sm text-gray-600 flex-shrink-0">
                              <Clock className="size-4" />
                              {exercise.duration} min
                            </div>
                          </div>
                          {isDisabled && !isSelected && (
                            <p className="text-xs text-red-600 mt-2">
                              Durée insuffisante ({exercise.duration} min nécessaire)
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}