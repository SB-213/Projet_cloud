import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { Calendar } from './ui/calendar';
import { Badge } from './ui/badge';
import { Save, Calendar as CalendarIcon } from 'lucide-react';
import { RecurringSchedule, Training } from '../App';
import { format, addDays, startOfWeek, isSameDay, parseISO } from 'date-fns@4.1.0';
import { fr } from 'date-fns@4.1.0/locale';

interface TrainingScheduleProps {
  recurringSchedule: RecurringSchedule;
  trainings: Training[];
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

export function TrainingSchedule({ recurringSchedule, trainings, onUpdateSchedule }: TrainingScheduleProps) {
  const [selectedDays, setSelectedDays] = useState<number[]>(recurringSchedule.days);
  const [startDate, setStartDate] = useState<Date>(parseISO(recurringSchedule.startDate));

  const toggleDay = (dayValue: number) => {
    if (selectedDays.includes(dayValue)) {
      setSelectedDays(selectedDays.filter(d => d !== dayValue));
    } else {
      setSelectedDays([...selectedDays, dayValue].sort());
    }
  };

  const handleSave = () => {
    onUpdateSchedule({
      days: selectedDays,
      startDate: format(startDate, 'yyyy-MM-dd'),
    });
  };

  // Générer les prochains entraînements basés sur la récurrence
  const getUpcomingTrainings = (count: number = 10): Date[] => {
    const upcoming: Date[] = [];
    let currentDate = new Date();
    let daysChecked = 0;
    const maxDaysToCheck = 100;

    while (upcoming.length < count && daysChecked < maxDaysToCheck) {
      if (selectedDays.includes(currentDate.getDay())) {
        upcoming.push(new Date(currentDate));
      }
      currentDate = addDays(currentDate, 1);
      daysChecked++;
    }

    return upcoming;
  };

  const upcomingTrainings = getUpcomingTrainings();

  // Compter les entraînements effectués
  const hasTrainingRecord = (date: Date): boolean => {
    return trainings.some(t => isSameDay(parseISO(t.date), date));
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Configuration des entraînements</CardTitle>
          <CardDescription>Définissez les jours d'entraînement récurrents</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label className="mb-3 block">Jours de la semaine</Label>
            <div className="space-y-2">
              {DAYS_OF_WEEK.map((day) => (
                <div
                  key={day.value}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Checkbox
                    id={`day-${day.value}`}
                    checked={selectedDays.includes(day.value)}
                    onCheckedChange={() => toggleDay(day.value)}
                  />
                  <label
                    htmlFor={`day-${day.value}`}
                    className="flex-1 cursor-pointer"
                  >
                    {day.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {selectedDays.length > 0 && (
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-orange-800 text-sm">
                <strong>Récurrence configurée :</strong> {selectedDays.length} jour(s) par semaine
              </p>
              <p className="text-orange-700 text-sm mt-1">
                {DAYS_OF_WEEK.filter(d => selectedDays.includes(d.value))
                  .map(d => d.label)
                  .join(', ')}
              </p>
            </div>
          )}

          <Button 
            onClick={handleSave} 
            className="w-full bg-orange-600 hover:bg-orange-700"
            disabled={selectedDays.length === 0}
          >
            <Save className="mr-2 size-4" />
            Enregistrer le planning
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Prochains entraînements</CardTitle>
          <CardDescription>
            {selectedDays.length > 0 
              ? 'Basé sur votre configuration' 
              : 'Configurez les jours d\'entraînement pour voir le planning'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selectedDays.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <CalendarIcon className="size-12 mx-auto mb-4 opacity-50" />
              <p>Aucun jour sélectionné</p>
              <p className="text-sm">Sélectionnez au moins un jour d'entraînement</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {upcomingTrainings.map((date, index) => {
                const hasRecord = hasTrainingRecord(date);
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg border bg-white hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-orange-100 text-orange-800">
                        <span className="text-xs">{format(date, 'MMM', { locale: fr })}</span>
                        <span>{format(date, 'd')}</span>
                      </div>
                      <div>
                        <div>{format(date, 'EEEE d MMMM yyyy', { locale: fr })}</div>
                        <div className="text-gray-500 text-sm">
                          {index === 0 && 'Aujourd\'hui'}
                          {index === 1 && 'Prochain entraînement'}
                          {index > 1 && `Dans ${index} séances`}
                        </div>
                      </div>
                    </div>
                    {hasRecord && (
                      <Badge className="bg-blue-600">
                        Enregistré
                      </Badge>
                    )}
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