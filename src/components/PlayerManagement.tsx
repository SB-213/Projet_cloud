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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from './ui/dialog';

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

export function PlayerManagement({ players, onAddPlayer, onDeletePlayer, onUpdatePlayer }: PlayerManagementProps) {
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [position, setPosition] = useState('');

    // L'état pour savoir si la fenêtre (Dialog) est ouverte ou fermée
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    // L'état pour savoir quel joueur on est en train de modifier
    const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

    // Les états pour les champs du formulaire de modification
    const [editName, setEditName] = useState('');
    const [editNumber, setEditNumber] = useState('');
    const [editPosition, setEditPosition] = useState('');
    //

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

    const handleEditClick = (player: Player) => {
        // 1. On stocke le joueur qu'on modifie
        console.log("Edit click !", player);

        setEditingPlayer(player);

        // 2. On pré-remplit les champs du formulaire avec ses infos
        setEditName(player.name);
        setEditNumber(player.number.toString());
        setEditPosition(player.position);

        // 3. On ouvre la fenêtre (Dialog)
        setIsEditDialogOpen(true);
    };

    // Appelé quand on clique sur "Enregistrer" dans la fenêtre
    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingPlayer) return; // Sécurité

        // On appelle la fonction de App.tsx pour mettre à jour
        onUpdatePlayer(editingPlayer.id, {
            name: editName,
            number: parseInt(editNumber) || editingPlayer.number,
            position: editPosition,
        });

        // On ferme la fenêtre
        setIsEditDialogOpen(false);
        setEditingPlayer(null);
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
                            {/* --- BOUTON AJOUTÉ --- */}
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditClick(player)}
                                className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                            >
                                <Edit className="size-4" />
                            </Button>
                            {/* --- FIN DU BOUTON AJOUTÉ --- */}

                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    // On ajoute une confirmation
                                    if (window.confirm(`Es-tu sûr de vouloir supprimer ${player.name} ?`)) {
                                        onDeletePlayer(player.id);
                                    }
                                }}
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



        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Modifier le joueur</DialogTitle>
                    <DialogDescription>
                        Mettez à jour les informations de {editingPlayer?.name}.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleEditSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label htmlFor="edit-name">Nom</Label>
                        <Input
                            id="edit-name"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="edit-number">Numéro</Label>
                        <Input
                            id="edit-number"
                            type="number"
                            min="1"
                            max="99"
                            value={editNumber}
                            onChange={(e) => setEditNumber(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="edit-position">Poste</Label>
                        <Select value={editPosition} onValueChange={setEditPosition}>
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

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="ghost">Annuler</Button>
                        </DialogClose>
                        <Button type="submit" className="bg-orange-600 hover:bg-orange-700">
                            Enregistrer
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    </div>
  );
}