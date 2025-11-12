import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { TrendingUp, Calendar } from 'lucide-react';
import { Player, Training } from '../App';

interface AttendanceStatsProps {
  players: Player[];
  trainings: Training[];
}

export function AttendanceStats({ players, trainings }: AttendanceStatsProps) {
  const getPlayerStats = (playerId: string) => {
    const attended = trainings.filter(t => t.attendees.includes(playerId)).length;
    const total = trainings.length;
    const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;
    return { attended, total, percentage };
  };

  const playerStats = players.map(player => ({
    ...player,
    stats: getPlayerStats(player.id),
  })).sort((a, b) => b.stats.percentage - a.stats.percentage);

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const totalTrainings = trainings.length;
  const averageAttendance = totalTrainings > 0
    ? Math.round(trainings.reduce((sum, t) => sum + t.attendees.length, 0) / totalTrainings)
    : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Total Entraînements</CardTitle>
            <Calendar className="size-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-orange-600">{totalTrainings}</div>
            <p className="text-gray-500 text-sm mt-1">Séances enregistrées</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Présence Moyenne</CardTitle>
            <TrendingUp className="size-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-orange-600">{averageAttendance} joueurs</div>
            <p className="text-gray-500 text-sm mt-1">Par entraînement</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Taux de présence par joueur</CardTitle>
          <CardDescription>Statistiques de participation aux entraînements</CardDescription>
        </CardHeader>
        <CardContent>
          {playerStats.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>Aucune statistique disponible</p>
              <p className="text-sm">Ajoutez des joueurs et enregistrez des présences</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Joueur</TableHead>
                    <TableHead>Poste</TableHead>
                    <TableHead>Présences</TableHead>
                    <TableHead>Taux</TableHead>
                    <TableHead>Progression</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {playerStats.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-600 text-white">
                            {player.number}
                          </div>
                          <span>{player.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{player.position}</TableCell>
                      <TableCell>
                        {player.stats.attended} / {player.stats.total}
                      </TableCell>
                      <TableCell>
                        <span className={getPercentageColor(player.stats.percentage)}>
                          {player.stats.percentage}%
                        </span>
                      </TableCell>
                      <TableCell className="w-[200px]">
                        <div className="flex items-center gap-2">
                          <Progress value={player.stats.percentage} className="flex-1" />
                          <Badge 
                            variant={player.stats.percentage >= 80 ? 'default' : 'secondary'}
                            className={player.stats.percentage >= 80 ? 'bg-orange-600' : ''}
                          >
                            {player.stats.percentage >= 80 ? 'Excellent' : 
                             player.stats.percentage >= 60 ? 'Bon' : 'À améliorer'}
                          </Badge>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}