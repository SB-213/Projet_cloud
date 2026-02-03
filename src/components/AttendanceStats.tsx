import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { TrendingUp, Calendar, Trophy } from 'lucide-react'; // J'ai juste ajouté Trophy
import { Player, Training, Match } from '../App';

interface AttendanceStatsProps {
    players: Player[];
    trainings: Training[];
    matches?: Match[]; // Optionnel pour éviter les erreurs si pas encore passé
}

export function AttendanceStats({ players, trainings, matches = [] }: AttendanceStatsProps) {

    // Fonction de calcul enrichie
    const getPlayerStats = (playerId: string) => {
        // 1. Stats Entraînements (Code original)
        const safeTrainings = trainings || [];
        const attended = safeTrainings.filter(t => t.attendees && t.attendees.includes(playerId)).length;
        const total = safeTrainings.length;
        const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;

        // 2. Stats Matchs (Nouveau)
        const safeMatches = matches || [];
        // Matchs joués (si le joueur est dans la liste des convoqués)
        const matchesPlayed = safeMatches.filter(m => m.convokedPlayers && m.convokedPlayers.includes(playerId)).length;

        // Buts marqués (on compte combien de fois l'ID apparait dans scorers)
        let goals = 0;
        safeMatches.forEach(m => {
            if (m.scorers) {
                goals += m.scorers.filter(id => id === playerId).length;
            }
        });

        return { attended, total, percentage, matchesPlayed, goals };
    };

    const safePlayers = players || [];

    const playerStats = safePlayers.map(player => ({
        ...player,
        stats: getPlayerStats(player.id),
    })).sort((a, b) => b.stats.percentage - a.stats.percentage);

    // Calcul du meilleur buteur pour la carte du haut
    const topScorer = [...playerStats].sort((a, b) => b.stats.goals - a.stats.goals)[0];

    const getPercentageColor = (percentage: number) => {
        if (percentage >= 80) return 'text-green-600';
        if (percentage >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    const safeTrainings = trainings || [];
    const totalTrainings = safeTrainings.length;

    const averageAttendance = totalTrainings > 0
        ? Math.round(safeTrainings.reduce((sum, t) => sum + (t.attendees?.length || 0), 0) / totalTrainings)
        : 0;

    return (
        <div className="space-y-6">
            {/* On passe de grid-cols-2 à grid-cols-3 pour afficher le buteur */}
            <div className="grid gap-6 md:grid-cols-3">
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

                {/* Nouvelle carte : Meilleur Buteur */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle>Meilleur Buteur</CardTitle>
                        <Trophy className="size-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-orange-600 font-bold truncate">
                            {topScorer && topScorer.stats.goals > 0 ? topScorer.name : '-'}
                        </div>
                        <p className="text-gray-500 text-sm mt-1">
                            {topScorer ? `${topScorer.stats.goals} buts marqués` : 'Aucun but'}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Performances Joueurs</CardTitle>
                    <CardDescription>Présence aux entraînements et statistiques de match</CardDescription>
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
                                        {/* Nouvelles colonnes */}
                                        <TableHead className="text-center">Matchs</TableHead>
                                        <TableHead className="text-center">Buts</TableHead>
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
                                            <TableCell className="w-[150px]">
                                                <div className="flex items-center gap-2">
                                                    <Progress value={player.stats.percentage} className="flex-1" />
                                                </div>
                                            </TableCell>
                                            {/* Nouvelles données affichées simplement */}
                                            <TableCell className="text-center font-medium">
                                                {player.stats.matchesPlayed}
                                            </TableCell>
                                            <TableCell className="text-center font-bold text-orange-700">
                                                {player.stats.goals > 0 ? player.stats.goals : '-'}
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