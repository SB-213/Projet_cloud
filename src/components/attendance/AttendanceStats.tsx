import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Progress } from '../ui/progress';
import { TrendingUp, Calendar, Trophy } from 'lucide-react';
import { Player, Training, Match, RecurringSchedule, Injury } from '../../types';

interface AttendanceStatsProps {
    players: Player[];
    trainings: Training[];
    matches?: Match[];
    recurringSchedule?: RecurringSchedule;
    injuries?: Injury[];
}

export function AttendanceStats({ players, trainings, matches = [], recurringSchedule, injuries = [] }: AttendanceStatsProps) {

    // Filtrer par période de saison
    const seasonStart = recurringSchedule?.startDate;
    const seasonEnd = recurringSchedule?.endDate;

    const safeTrainings = (trainings || []).filter(t =>
        !t.isCancelled &&
        (!seasonStart || t.date >= seasonStart) &&
        (!seasonEnd || t.date <= seasonEnd)
    );
    const safeMatches = (matches || []).filter(m =>
        !m.isCancelled &&
        (!seasonStart || m.date >= seasonStart) &&
        (!seasonEnd || m.date <= seasonEnd)
    );

    const isInjuredOnDate = (playerId: string, date: string) =>
        injuries.some(i =>
            i.playerId === playerId &&
            date >= i.startDate &&
            (!i.endDate || date <= i.endDate)
        );

    const getPlayerStats = (playerId: string) => {
        // Exclure les entraînements où le joueur était blessé du total
        const validTrainings = safeTrainings.filter(t => !isInjuredOnDate(playerId, t.date));
        const attended = validTrainings.filter(t => t.attendees && t.attendees.includes(playerId)).length;
        const total = validTrainings.length;
        const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;

        const validMatches = safeMatches.filter(m => !isInjuredOnDate(playerId, m.date));
        const matchesPlayed = validMatches.filter(m => m.convokedPlayers && m.convokedPlayers.includes(playerId)).length;

        let goals = 0;
        safeMatches.forEach(m => {
            if (m.scorers) {
                goals += m.scorers.filter(id => id === playerId).length;
            }
        });

        const currentlyInjured = injuries.some(i => i.playerId === playerId && !i.endDate);

        return { attended, total, percentage, matchesPlayed, goals, currentlyInjured };
    };

    const safePlayers = players || [];

    const playerStats = safePlayers.map(player => ({
        ...player,
        stats: getPlayerStats(player.id),
    })).sort((a, b) => b.stats.percentage - a.stats.percentage);

    const topScorer = [...playerStats].sort((a, b) => b.stats.goals - a.stats.goals)[0];

    const getPercentageColor = (percentage: number) => {
        if (percentage >= 80) return 'text-green-600';
        if (percentage >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    const totalTrainings = safeTrainings.length;

    const averageAttendance = totalTrainings > 0
        ? Math.round(safeTrainings.reduce((sum, t) => sum + (t.attendees?.length || 0), 0) / totalTrainings)
        : 0;

    return (
        <div className="space-y-6">
            {seasonStart && seasonEnd && (
                <div className="text-sm text-gray-500 bg-orange-50 border border-orange-100 rounded-lg px-4 py-2">
                    📅 Statistiques de la saison : <span className="font-medium text-orange-700">{seasonStart}</span> → <span className="font-medium text-orange-700">{seasonEnd}</span>
                </div>
            )}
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
                                                    <div className="flex items-center gap-2">
                                                        <span>{player.name}</span>
                                                        {player.stats.currentlyInjured && <span className="text-xs bg-red-100 text-red-700 border border-red-200 px-1.5 py-0.5 rounded-full">🤕 Blessé</span>}
                                                    </div>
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
