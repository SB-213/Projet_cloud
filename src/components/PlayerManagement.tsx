import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { UserPlus, Trash2, Edit } from 'lucide-react';
import { Player } from '../App';
import { Badge } from './ui/badge';

interface PlayerManagementProps {
  players: Player[];
  onAddPlayer: (player: Omit<Player, 'id'>) => void;
  onDeletePlayer: (id: string) => void;
  onUpdatePlayer: (id: string, updates: Partial<Player>) => void;
}

const POSITIONS = ['Gardien', 'Défenseur', 'Milieu', 'Attaquant'];

const POSITION_COLORS: Record<string, string> = {
  'Gardien': 'bg-yellow-500',
  'Défenseur': 'bg-blue-500',
  'Milieu': 'bg-green-500',
  'Attaquant': 'bg-red-500',
};

export function PlayerManagement({ players, onAddPlayer, onDeletePlayer }: PlayerManagementProps) {
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [position, setPosition] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !number || !position) return;

    onAddPlayer({
      name,
      number: parseInt(number),
      position,
    });

    setName('');
    setNumber('');
    setPosition('');
  };

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle>Ajouter un joueur</CardTitle>
          <CardDescription>Remplissez les informations du joueur</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom</Label>
              <Input
                id="name"
                placeholder="Nom du joueur"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="number">Numéro</Label>
              <Input
                id="number"
                type="number"
                placeholder="1-99"
                min="1"
                max="99"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="position">Poste</Label>
              <Select value={position} onValueChange={setPosition}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un poste" />
                </SelectTrigger>
                <SelectContent>
                  {POSITIONS.map((pos) => (
                    <SelectItem key={pos} value={pos}>
                      {pos}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700">
              <UserPlus className="mr-2 size-4" />
              Ajouter le joueur
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Liste des joueurs ({players.length})</CardTitle>
          <CardDescription>Gérez votre effectif</CardDescription>
        </CardHeader>
        <CardContent>
          {players.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <UserPlus className="size-12 mx-auto mb-4 opacity-50" />
              <p>Aucun joueur enregistré</p>
              <p className="text-sm">Ajoutez votre premier joueur pour commencer</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>N°</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead>Poste</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell>
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-600 text-white">
                          {player.number}
                        </div>
                      </TableCell>
                      <TableCell>{player.name}</TableCell>
                      <TableCell>
                        <Badge className={POSITION_COLORS[player.position] || 'bg-gray-500'}>
                          {player.position}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDeletePlayer(player.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="size-4" />
                        </Button>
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