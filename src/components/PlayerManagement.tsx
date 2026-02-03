import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { UserPlus, Trash2, Edit2, ArrowUp, ArrowDown, Check, X, Star } from 'lucide-react';
import { Player } from '../App';
import { Badge } from './ui/badge';

interface PlayerManagementProps {
    players: Player[];
    onAddPlayer: (player: Omit<Player, 'id'>) => void;
    onDeletePlayer: (id: string) => void;
    onUpdatePlayer: (id: string, updates: Partial<Player>) => void;
}

const POSITIONS = ['Gardien', 'Défenseur', 'Milieu', 'Attaquant'];

const ROLES_BY_POSITION: Record<string, string[]> = {
    'Gardien': ['Gardien'],
    'Défenseur': ['Central', 'Latéral', 'Piston'],
    'Milieu': ['Défensif', 'Relayeur', 'Offensif', 'Ailier'],
    'Attaquant': ['Buteur', 'Ailier', 'Faux 9', 'Second attaquant'],
};

const POSITION_COLORS: Record<string, string> = {
    'Gardien': 'bg-yellow-500',
    'Défenseur': 'bg-blue-500',
    'Milieu': 'bg-green-500',
    'Attaquant': 'bg-red-500',
};

export function PlayerManagement({ players, onAddPlayer, onDeletePlayer, onUpdatePlayer }: PlayerManagementProps) {
    const [name, setName] = useState('');
    const [number, setNumber] = useState('');
    const [position, setPosition] = useState('');
    const [role, setRole] = useState('');
    const [rating, setRating] = useState<number>(2);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Player>>({});

    const [sortConfig, setSortConfig] = useState<{ key: keyof Player; direction: 'asc' | 'desc' } | null>(null);

    const handleSort = (key: keyof Player) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedPlayers = useMemo(() => {
        let sortableItems = [...players];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                // Tri par Numéro
                if (sortConfig.key === 'number') {
                    return sortConfig.direction === 'asc' ? a.number - b.number : b.number - a.number;
                }
                // --- AJOUT : Tri par Niveau (Rating) ---
                if (sortConfig.key === 'rating') {
                    const rateA = a.rating || 0;
                    const rateB = b.rating || 0;
                    return sortConfig.direction === 'asc' ? rateA - rateB : rateB - rateA;
                }
                // Tri par Texte (Nom, Position, etc.)
                // @ts-ignore
                const aValue = (a[sortConfig.key] || '').toString().toLowerCase();
                // @ts-ignore
                const bValue = (b[sortConfig.key] || '').toString().toLowerCase();

                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems;
    }, [players, sortConfig]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !number || !position) return;

        onAddPlayer({
            name,
            number: parseInt(number),
            position,
            role: role || undefined,
            rating: rating,
        });

        setName('');
        setNumber('');
        setPosition('');
        setRole('');
        setRating(2);
    };

    const startEdit = (player: Player) => {
        setEditingId(player.id);
        setEditForm({
            name: player.name,
            number: player.number,
            position: player.position,
            role: player.role,
            rating: player.rating || 2
        });
    };

    const saveEdit = (id: string) => {
        if (editForm.name && editForm.number && editForm.position) {
            onUpdatePlayer(id, { ...editForm, number: Number(editForm.number) });
            setEditingId(null);
            setEditForm({});
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({});
    };

    const StarRating = ({ value, onChange, editable = false }: { value: number, onChange?: (val: number) => void, editable?: boolean }) => {
        return (
            <div className="flex gap-0.5">
                {[1, 2, 3].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => editable && onChange && onChange(star)}
                        className={`${editable ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`}
                    >
                        <Star
                            className="size-4"
                            style={{
                                fill: star <= value ? '#eab308' : 'transparent',
                                color: star <= value ? '#eab308' : '#d1d5db'
                            }}
                        />
                    </button>
                ))}
            </div>
        );
    };

    return (
        <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-1 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Ajouter un joueur</CardTitle>
                        <CardDescription>Notez le niveau pour l'équilibrage des équipes</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Nom</Label>
                                <Input id="name" placeholder="Nom du joueur" value={name} onChange={(e) => setName(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="number">Numéro</Label>
                                <Input id="number" type="number" min="1" max="99" value={number} onChange={(e) => setNumber(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="position">Poste</Label>
                                <Select value={position} onValueChange={(val) => { setPosition(val); setRole(''); }}>
                                    <SelectTrigger><SelectValue placeholder="Sélectionner un poste" /></SelectTrigger>
                                    <SelectContent>
                                        {POSITIONS.map((pos) => (<SelectItem key={pos} value={pos}>{pos}</SelectItem>))}
                                    </SelectContent>
                                </Select>
                            </div>
                            {position && ROLES_BY_POSITION[position] && (
                                <div className="space-y-2 animate-in fade-in">
                                    <Label htmlFor="role">Rôle</Label>
                                    <Select value={role} onValueChange={setRole}>
                                        <SelectTrigger><SelectValue placeholder="Sélectionner un rôle" /></SelectTrigger>
                                        <SelectContent>
                                            {ROLES_BY_POSITION[position].map((r) => (<SelectItem key={r} value={r}>{r}</SelectItem>))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label>Niveau (Estimation)</Label>
                                <div className="flex items-center gap-2 p-2 border rounded-md justify-center bg-gray-50">
                                    <StarRating value={rating} onChange={setRating} editable={true} />
                                    <span className="text-sm text-gray-500 ml-2">
                                        {rating === 1 ? 'Débutant' : rating === 2 ? 'Moyen' : 'Confirmé'}
                                    </span>
                                </div>
                            </div>
                            <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700">
                                <UserPlus className="mr-2 size-4" /> Ajouter le joueur
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>

            <Card className="md:col-span-2 h-fit">
                <CardHeader>
                    <CardTitle>Liste des joueurs ({players.length})</CardTitle>
                    <CardDescription>Gérez les notes pour des équipes équilibrées</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[60px] cursor-pointer hover:bg-gray-50" onClick={() => handleSort('number')}>
                                        <div className="flex items-center gap-1">
                                            N° {sortConfig?.key === 'number' && (sortConfig.direction === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                                        </div>
                                    </TableHead>
                                    <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('name')}>
                                        <div className="flex items-center gap-1">
                                            Nom {sortConfig?.key === 'name' && (sortConfig.direction === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                                        </div>
                                    </TableHead>
                                    <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('position')}>
                                        <div className="flex items-center gap-1">
                                            Poste {sortConfig?.key === 'position' && (sortConfig.direction === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                                        </div>
                                    </TableHead>
                                    {/* --- MODIFICATION ICI : Entête cliquable pour le Niveau --- */}
                                    <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('rating')}>
                                        <div className="flex items-center gap-1">
                                            Niveau {sortConfig?.key === 'rating' && (sortConfig.direction === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                                        </div>
                                    </TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedPlayers.map((player) => {
                                    const isEditing = editingId === player.id;
                                    return isEditing ? (
                                        <TableRow key={player.id} className="bg-orange-50/50">
                                            <TableCell><Input type="number" className="w-14 h-8" value={editForm.number} onChange={(e) => setEditForm({ ...editForm, number: parseInt(e.target.value) })} /></TableCell>
                                            <TableCell><Input className="h-8" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} /></TableCell>
                                            <TableCell>
                                                <Select value={editForm.position} onValueChange={(val) => setEditForm({ ...editForm, position: val, role: '' })}>
                                                    <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                                                    <SelectContent>{POSITIONS.map((pos) => (<SelectItem key={pos} value={pos}>{pos}</SelectItem>))}</SelectContent>
                                                </Select>
                                            </TableCell>
                                            <TableCell>
                                                <StarRating value={editForm.rating || 2} onChange={(val) => setEditForm({ ...editForm, rating: val })} editable={true} />
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button size="sm" onClick={() => saveEdit(player.id)} className="bg-green-600 h-8 w-8 p-0"><Check className="size-4" /></Button>
                                                    <Button size="sm" variant="ghost" onClick={cancelEdit} className="text-red-600 h-8 w-8 p-0"><X className="size-4" /></Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        <TableRow key={player.id}>
                                            <TableCell><div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-600 text-white font-medium text-sm">{player.number}</div></TableCell>
                                            <TableCell className="font-medium">{player.name}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <Badge className={`${POSITION_COLORS[player.position]} hover:${POSITION_COLORS[player.position]}`}>{player.position}</Badge>
                                                    {player.role && <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full border">{player.role}</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell><StarRating value={player.rating || 2} /></TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" onClick={() => startEdit(player)} className="text-blue-600 hover:bg-blue-50"><Edit2 className="size-4" /></Button>
                                                <Button variant="ghost" size="sm" onClick={() => { if (window.confirm('Supprimer ?')) onDeletePlayer(player.id); }} className="text-red-600 hover:bg-red-50"><Trash2 className="size-4" /></Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}