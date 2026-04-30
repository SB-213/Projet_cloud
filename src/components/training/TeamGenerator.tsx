import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Player, Training } from '../../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Users, Shuffle, Star, AlertCircle, ArrowRight, ArrowLeft, LogOut, Save, CheckCircle2 } from 'lucide-react';

interface TeamGeneratorProps {
    players: Player[];
    trainings: Training[];
    selectedDate: Date;
    onSaveTeams: (date: string, teams: Player[][]) => void;
}

export function TeamGenerator({ players, trainings, selectedDate, onSaveTeams }: TeamGeneratorProps) {
    const [numberOfTeams, setNumberOfTeams] = useState<string>("2");
    const [teams, setTeams] = useState<Player[][]>([]);
    const [bench, setBench] = useState<Player[]>([]);
    const [isSaved, setIsSaved] = useState(false); // État pour savoir si c'est sauvegardé

    // --- CHARGEMENT DES DONNÉES ---
    // Quand la date change, on regarde s'il y a déjà des équipes sauvegardées
    useEffect(() => {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const training = trainings.find(t => t.date === dateStr);

        if (training && training.teams && training.teams.length > 0) {
            setTeams(training.teams);
            setBench([]); // On pourrait aussi sauvegarder le banc, mais pour l'instant on reset
            setIsSaved(true);
            setNumberOfTeams(training.teams.length.toString());
        } else {
            setTeams([]);
            setBench([]);
            setIsSaved(false);
        }
    }, [selectedDate, trainings]);

    // Récupère les présents (base pour la génération)
    const presentPlayers = useMemo(() => {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const training = trainings.find(t => t.date === dateStr);
        if (!training) return [];
        return players.filter(p => training.attendees?.includes(p.id));
    }, [players, trainings, selectedDate]);

    const handleGenerate = () => {
        const numTeams = parseInt(numberOfTeams);
        const newTeams: Player[][] = Array.from({ length: numTeams }, () => []);

        setBench([]);

        const goalkeepers = presentPlayers.filter(p => p.position === 'Gardien');
        const defenders = presentPlayers.filter(p => p.position === 'Défenseur');
        const midfielders = presentPlayers.filter(p => p.position === 'Milieu');
        const attackers = presentPlayers.filter(p => p.position === 'Attaquant');

        const distributeGroup = (group: Player[]) => {
            const shuffled = [...group].sort((a, b) => {
                const ratingA = (a.rating || 2) + Math.random() * 0.5;
                const ratingB = (b.rating || 2) + Math.random() * 0.5;
                return ratingB - ratingA;
            });

            shuffled.forEach((player) => {
                let targetTeamIndex = 0;
                let minCount = Infinity;

                for(let i=0; i<numTeams; i++) {
                    if (newTeams[i].length < minCount) {
                        minCount = newTeams[i].length;
                        targetTeamIndex = i;
                    } else if (newTeams[i].length === minCount) {
                        const strengthA = getTeamStrength(newTeams[targetTeamIndex]);
                        const strengthB = getTeamStrength(newTeams[i]);
                        if (strengthB < strengthA) {
                            targetTeamIndex = i;
                        }
                    }
                }
                newTeams[targetTeamIndex].push(player);
            });
        };

        distributeGroup(goalkeepers);
        distributeGroup(defenders);
        distributeGroup(midfielders);
        distributeGroup(attackers);

        setTeams(newTeams);
        setIsSaved(false); // Dès qu'on régénère, ce n'est plus sauvegardé
    };

    const handleSave = () => {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        onSaveTeams(dateStr, teams);
        setIsSaved(true);
        alert("Équipes figées pour cette séance !");
    };

    const getTeamStrength = (team: Player[]) => {
        return team.reduce((sum, p) => sum + (p.rating || 2), 0);
    };

    // Modification d'équipe = perte du statut "Sauvegardé"
    const markAsUnsaved = () => setIsSaved(false);

    const movePlayer = (player: Player, fromTeamIndex: number, direction: 'left' | 'right') => {
        markAsUnsaved();
        const newTeams = [...teams];
        const toTeamIndex = direction === 'right'
            ? (fromTeamIndex + 1) % teams.length
            : (fromTeamIndex - 1 + teams.length) % teams.length;

        newTeams[fromTeamIndex] = newTeams[fromTeamIndex].filter(p => p.id !== player.id);
        newTeams[toTeamIndex].push(player);
        setTeams(newTeams);
    };

    const moveToBench = (player: Player, fromTeamIndex: number) => {
        markAsUnsaved();
        const newTeams = [...teams];
        newTeams[fromTeamIndex] = newTeams[fromTeamIndex].filter(p => p.id !== player.id);
        setTeams(newTeams);
        setBench([...bench, player]);
    };

    const moveFromBench = (player: Player, toTeamIndex: number) => {
        markAsUnsaved();
        setBench(bench.filter(p => p.id !== player.id));
        const newTeams = [...teams];
        newTeams[toTeamIndex].push(player);
        setTeams(newTeams);
    };

    const maxTeamSize = Math.ceil(presentPlayers.length / parseInt(numberOfTeams));

    // ... Styles identiques ...
    const POSITION_STYLES: Record<string, string> = {
        'Gardien': 'bg-yellow-500 text-white hover:bg-yellow-600 border-transparent',
        'Défenseur': 'bg-blue-500 text-white hover:bg-blue-600 border-transparent',
        'Milieu': 'bg-green-500 text-white hover:bg-green-600 border-transparent',
        'Attaquant': 'bg-red-500 text-white hover:bg-red-600 border-transparent',
    };

    const PlayerCard = ({ player, teamIndex, isBench = false }: { player: Player, teamIndex?: number, isBench?: boolean }) => (
        <div className={`flex items-center justify-between p-2 border rounded-md shadow-sm group transition-all ${isBench ? 'bg-muted border-dashed' : 'bg-card'}`}>
            {!isBench && teamIndex !== undefined && (
                <button onClick={() => movePlayer(player, teamIndex, 'left')} className="text-muted-foreground hover:text-foreground p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowLeft className="size-4" />
                </button>
            )}
            <div className="flex-1 flex items-center gap-3 px-2 min-w-0">
                <div className={`font-bold w-6 text-center ${isBench ? 'text-muted-foreground' : 'text-muted-foreground'}`}>{player.number}</div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className={`font-medium text-sm truncate ${isBench ? 'text-muted-foreground' : 'text-foreground'}`}>{player.name}</span>
                        <div className="flex gap-0.5">
                            {[1, 2, 3].map((star) => (
                                <Star key={star} className="size-3" style={{ fill: star <= (player.rating || 2) ? '#eab308' : 'transparent', color: star <= (player.rating || 2) ? '#eab308' : '#d1d5db' }} />
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge className={`text-[10px] px-1.5 py-0 h-5 font-normal ${POSITION_STYLES[player.position] || 'bg-gray-500'}`}>{player.position}</Badge>
                    </div>
                </div>
            </div>
            {!isBench && teamIndex !== undefined ? (
                <div className="flex items-center gap-1">
                    <button onClick={() => moveToBench(player, teamIndex)} className="text-muted-foreground hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"><LogOut className="size-4" /></button>
                    <button onClick={() => movePlayer(player, teamIndex, 'right')} className="text-muted-foreground hover:text-foreground p-1 opacity-0 group-hover:opacity-100 transition-opacity"><ArrowRight className="size-4" /></button>
                </div>
            ) : (
                <div className="flex items-center gap-1">
                    {teams.map((_, idx) => (
                        <button key={idx} onClick={() => moveFromBench(player, idx)} className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${idx === 0 ? 'bg-blue-100 text-blue-700' : idx === 1 ? 'bg-red-100 text-red-700' : 'bg-muted'}`}>
                            {idx + 1}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="size-6 text-orange-600" /> Générateur d'équipes
                            </CardTitle>
                            <CardDescription>
                                Basé sur les présents du {format(selectedDate, 'dd MMMM', { locale: fr })}
                            </CardDescription>
                        </div>

                        {/* Indicateur de sauvegarde */}
                        {isSaved && teams.length > 0 && (
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 px-3 py-1 text-sm flex items-center gap-2 w-fit">
                                <CheckCircle2 className="size-4" /> Équipes figées
                            </Badge>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row gap-4 items-end mb-6 bg-muted p-4 rounded-lg border">
                        <div className="space-y-2 flex-1 w-full">
                            <label className="text-sm font-medium">Nombre de joueurs présents</label>
                            <div className="text-2xl font-bold text-foreground flex items-center gap-2">
                                {presentPlayers.length}
                                {presentPlayers.length === 0 && <span className="text-sm font-normal text-red-500 flex items-center"><AlertCircle className="size-4 mr-1"/>Aucun présent</span>}
                            </div>
                        </div>

                        <div className="space-y-2 flex-1 w-full">
                            <label className="text-sm font-medium">Nombre d'équipes</label>
                            <Select value={numberOfTeams} onValueChange={setNumberOfTeams}>
                                <SelectTrigger className="dark:border-slate-600 dark:bg-slate-800"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="2">2 Équipes</SelectItem>
                                    <SelectItem value="3">3 Équipes</SelectItem>
                                    <SelectItem value="4">4 Équipes</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex gap-2 w-full md:w-auto">
                            <Button onClick={handleGenerate} disabled={presentPlayers.length < 2} className="flex-1 bg-card text-orange-600 border border-orange-200 hover:bg-orange-50 h-10">
                                <Shuffle className="mr-2 size-4" /> {teams.length > 0 ? "Régénérer" : "Générer"}
                            </Button>

                            {/* BOUTON SAUVEGARDER */}
                            {teams.length > 0 && (
                                <Button onClick={handleSave} className={`flex-1 h-10 ${isSaved ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
                                    <Save className="mr-2 size-4" /> {isSaved ? "Mis à jour" : "Figer"}
                                </Button>
                            )}
                        </div>
                    </div>

                    {teams.length > 0 && (
                        <div className="space-y-8">
                            <div className={`grid gap-6 md:grid-cols-${teams.length > 2 ? '2 lg:grid-cols-2' : '2'}`}>
                                {teams.map((team, index) => {
                                    const totalStars = getTeamStrength(team);
                                    const avgStars = team.length > 0 ? (totalStars / team.length).toFixed(1) : "0";
                                    return (
                                        <Card key={index} className={`border-2 border-dashed overflow-hidden shadow-sm ${index === 0 ? 'border-blue-200' : index === 1 ? 'border-red-200' : 'border-border'}`}>
                                            <div className={`p-3 font-bold text-center border-b ${index === 0 ? 'bg-blue-50 text-blue-800' : index === 1 ? 'bg-red-50 text-red-800' : 'bg-muted text-foreground'}`}>
                                                ÉQUIPE {index + 1}
                                                <div className="text-xs font-normal opacity-80 mt-1 flex justify-center gap-3">
                                                    <span>{team.length} Joueurs</span>
                                                    <span className="flex items-center gap-1"><Star className="size-3 fill-current"/> Force: {avgStars}</span>
                                                </div>
                                            </div>
                                            <div className="p-2 space-y-2">
                                                {team.map(player => <PlayerCard key={player.id} player={player} teamIndex={index} />)}
                                                {Array.from({ length: Math.max(0, maxTeamSize - team.length) }).map((_, i) => (
                                                    <div key={`empty-${i}`} className="flex items-center justify-center p-3 border-2 border-dashed rounded-md bg-muted text-muted-foreground text-sm italic">Place libre</div>
                                                ))}
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>

                            {bench.length > 0 && (
                                <div className="border-t pt-6">
                                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <LogOut className="size-4" /> Banc / Blessés ({bench.length})
                                    </h3>
                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                        {bench.map(player => <PlayerCard key={player.id} player={player} isBench={true} />)}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
