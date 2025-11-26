import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Calendar } from './ui/calendar';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Trophy, CalendarIcon, Clock, MapPin, Home, Plane, Trash2, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { Match } from '../App';
import { format, parseISO, isBefore, addDays, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';

interface MatchManagementProps {
  matches: Match[];
  onAddMatch: (match: Omit<Match, 'id'>) => void;
  onDeleteMatch: (id: string) => void;
  onUpdateMatch: (id: string, updates: Partial<Match>) => void;
}

export function MatchManagement({ matches, onAddMatch, onDeleteMatch }: MatchManagementProps) {
  const [date, setDate] = useState<Date>(new Date());
  const [time, setTime] = useState('15:00');
  const [opponent, setOpponent] = useState('');
  const [location, setLocation] = useState('');
  const [isHome, setIsHome] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!opponent || !location) return;

    onAddMatch({
      date: format(date, 'yyyy-MM-dd'),
      time,
      opponent,
      location,
      isHome,
    });

    // Reset form
    setDate(new Date());
    setTime('15:00');
    setOpponent('');
    setLocation('');
    setIsHome(true);
  };

  // Trier les matchs par date
  const sortedMatches = [...matches].sort((a, b) => {
    const dateA = parseISO(`${a.date}T${a.time}`);
    const dateB = parseISO(`${b.date}T${b.time}`);
    return dateA.getTime() - dateB.getTime();
  });

  // Séparer les matchs à venir et passés
  const now = new Date();
  const upcomingMatches = sortedMatches.filter(m => !isBefore(parseISO(`${m.date}T${m.time}`), now));
  const pastMatches = sortedMatches.filter(m => isBefore(parseISO(`${m.date}T${m.time}`), now));

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle>Ajouter un match</CardTitle>
          <CardDescription>Planifiez vos rencontres</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Date du match</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="mr-2 size-4" />
                    {format(date, 'PPP', { locale: fr })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => d && setDate(d)}
                    locale={fr}
                  />
                </PopoverContent>
              </Popover>
            </div>

              <div className="flex gap-2">
                  <Button
                      variant="outline"
                      className="flex-1"
                      type="button" // Important pour ne pas soumettre le formulaire
                      onClick={() => setDate(subDays(date, 1))}
                  >
                      <ChevronLeft className="size-4 mr-1" />
                      Précédent
                  </Button>
                  <Button
                      variant="outline"
                      className="flex-1"
                      type="button" // Important pour ne pas soumettre le formulaire
                      onClick={() => setDate(addDays(date, 1))}
                  >
                      Suivant
                      <ChevronRight className="size-4 ml-1" />
                  </Button>
              </div>

            <div className="space-y-2">
              <Label htmlFor="time">Heure</Label>
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-gray-500" />
                <Input
                  id="time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="opponent">Adversaire</Label>
              <Input
                id="opponent"
                placeholder="Nom de l'équipe adverse"
                value={opponent}
                onChange={(e) => setOpponent(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Lieu</Label>
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-gray-500" />
                <Input
                  id="location"
                  placeholder="Stade, ville"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-2">
                {isHome ? <Home className="size-4 text-green-600" /> : <Plane className="size-4 text-blue-600" />}
                <Label htmlFor="isHome" className="cursor-pointer">
                  {isHome ? 'Match à domicile' : 'Match à l\'extérieur'}
                </Label>
              </div>
              <Switch
                id="isHome"
                checked={isHome}
                onCheckedChange={setIsHome}
              />
            </div>

            <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700">
              <Plus className="mr-2 size-4" />
              Ajouter le match
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Calendrier des matchs</CardTitle>
          <CardDescription>Tous vos matchs planifiés</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Matchs à venir */}
          <div>
            <h3 className="text-orange-800 mb-3 flex items-center gap-2">
              <Trophy className="size-5" />
              Matchs à venir ({upcomingMatches.length})
            </h3>
            {upcomingMatches.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Aucun match planifié</p>
            ) : (
              <div className="space-y-3">
                {upcomingMatches.map((match) => (
                  <div
                    key={match.id}
                    className="p-4 border rounded-lg bg-white hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge className={match.isHome ? 'bg-green-600' : 'bg-blue-600'}>
                            {match.isHome ? (
                              <><Home className="size-3 mr-1" /> Domicile</>
                            ) : (
                              <><Plane className="size-3 mr-1" /> Extérieur</>
                            )}
                          </Badge>
                          <span className="text-gray-600">VS</span>
                          <span>{match.opponent}</span>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <CalendarIcon className="size-4" />
                            {format(parseISO(match.date), 'EEEE d MMMM yyyy', { locale: fr })}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="size-4" />
                            {match.time}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <MapPin className="size-4" />
                          {match.location}
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteMatch(match.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Matchs passés */}
          {pastMatches.length > 0 && (
            <div>
              <h3 className="text-gray-600 mb-3">
                Matchs passés ({pastMatches.length})
              </h3>
              <div className="space-y-2">
                {pastMatches.map((match) => (
                  <div
                    key={match.id}
                    className="p-3 border rounded-lg bg-gray-50 opacity-75"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 text-sm">
                          <Badge variant="outline" className="text-xs">
                            {match.isHome ? 'Domicile' : 'Extérieur'}
                          </Badge>
                          <span>VS {match.opponent}</span>
                          <span className="text-gray-500">
                            • {format(parseISO(match.date), 'd MMM', { locale: fr })}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteMatch(match.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}