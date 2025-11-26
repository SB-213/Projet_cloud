import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Calendar } from './ui/calendar';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { Save, CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Player, Training, RecurringSchedule } from '../App';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { format, addDays, subDays, startOfWeek, addWeeks } from 'date-fns';
import { fr } from 'date-fns/locale';

interface AttendanceTrackerProps {
  players: Player[];
  trainings: Training[];
  recurringSchedule: RecurringSchedule;
  onSaveTraining: (date: string, attendees: string[]) => void;
}

export function AttendanceTracker({ players, trainings, recurringSchedule, onSaveTraining }: AttendanceTrackerProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [attendees, setAttendees] = useState<Set<string>>(new Set());

  useEffect(() => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const training = trainings.find(t => t.date === dateStr);
    if (training) {
      setAttendees(new Set(training.attendees));
    } else {
      setAttendees(new Set());
    }
  }, [selectedDate, trainings]);

  const toggleAttendee = (playerId: string) => {
    const newAttendees = new Set(attendees);
    if (newAttendees.has(playerId)) {
      newAttendees.delete(playerId);
    } else {
      newAttendees.add(playerId);
    }
    setAttendees(newAttendees);
  };

  const handleSave = () => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    onSaveTraining(dateStr, Array.from(attendees));
  };

  // Fonction pour obtenir le prochain jour d'entraînement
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

  // Fonction pour obtenir le jour d'entraînement précédent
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

  const presentCount = attendees.size;
  const absentCount = players.length - presentCount;

  const isMinMet = presentCount >= 10;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Sélectionner une date</CardTitle>
          <CardDescription>Choisissez la date de l'entraînement</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center">
          <div className="w-full space-y-4">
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
              <div className="p-2 bg-green-100 border border-green-300 rounded-lg text-center text-green-800 text-sm">
                Jour d'entraînement planifié
              </div>
            )}
          </div>

            <div className="w-full space-y-3 mt-4">
                <div
                    className={`flex justify-between items-center p-4 rounded-lg 
                ${isMinMet ? 'bg-green-50' : 'bg-orange-50'}`
                    }
                >
              <span
                  className={isMinMet ? 'text-green-800' : 'text-orange-800'}
              >
                Présents
              </span>
                    <Badge
                        variant={isMinMet ? 'default' : 'destructive'}
                        // Ajout de la classe bg-green-600 quand c'est 'default'
                        className={isMinMet ? 'bg-green-600' : 'bg-orange-600'}
                    >
                        {presentCount}
                    </Badge>
            </div>
            <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg">
              <span className="text-red-800">Absents</span>
              <Badge variant="destructive">{absentCount}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Liste des joueurs</CardTitle>
          <CardDescription>Cochez les joueurs présents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {players.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                Aucun joueur. Ajoutez des joueurs dans l'onglet "Joueurs".
              </p>
            ) : (
              players.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Checkbox
                    id={`player-${player.id}`}
                    checked={attendees.has(player.id)}
                    onCheckedChange={() => toggleAttendee(player.id)}
                  />
                  <label
                    htmlFor={`player-${player.id}`}
                    className="flex-1 cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-600 text-white">
                        {player.number}
                      </div>
                      <div>
                        <div>{player.name}</div>
                        <div className="text-gray-500 text-sm">{player.position}</div>
                      </div>
                    </div>
                  </label>
                </div>
              ))
            )}
          </div>

          {players.length > 0 && (
            <Button onClick={handleSave} className="w-full mt-6 bg-orange-600 hover:bg-orange-700">
              <Save className="mr-2 size-4" />
              Enregistrer la présence
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}