import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Trash2, Plus, Clock, Edit2, Check, X } from 'lucide-react';
import { Exercise } from '../../types';
import { CATEGORIES, CATEGORY_COLORS } from '../../constants';

interface ExerciseManagementProps {
    exercises: Exercise[];
    onAddExercise: (exercise: Omit<Exercise, 'id'>) => void;
    onDeleteExercise: (id: string) => void;
    onUpdateExercise: (id: string, updates: Partial<Exercise>) => void;
}

export function ExerciseManagement({ exercises, onAddExercise, onDeleteExercise, onUpdateExercise }: ExerciseManagementProps) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [duration, setDuration] = useState('');
    const [category, setCategory] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Exercise>>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !category || !duration) return;

        onAddExercise({
            name,
            description,
            duration: parseInt(duration),
            category,
        });

        // Reset form
        setName('');
        setDescription('');
        setDuration('');
        setCategory('');
    };

    const startEdit = (exercise: Exercise) => {
        setEditingId(exercise.id);
        setEditForm({
            name: exercise.name,
            description: exercise.description,
            duration: exercise.duration,
            category: exercise.category,
        });
    };

    const saveEdit = (id: string) => {
        if (editForm.name && editForm.category && editForm.duration) {
            onUpdateExercise(id, editForm);
            setEditingId(null);
            setEditForm({});
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({});
    };

    // Grouper les exercices par catégorie
    const exercisesByCategory = exercises.reduce((acc, exercise) => {
        if (!acc[exercise.category]) {
            acc[exercise.category] = [];
        }
        acc[exercise.category].push(exercise);
        return acc;
    }, {} as Record<string, Exercise[]>);

    return (
        <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-1">
                <CardHeader>
                    <CardTitle>Ajouter un exercice</CardTitle>
                    <CardDescription>Créez votre bibliothèque d'exercices</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nom de l'exercice</Label>
                            <Input
                                id="name"
                                placeholder="Ex: Passes courtes"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="dark:border-slate-600 dark:bg-slate-800"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                placeholder="Décrivez l'exercice..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                className="dark:border-slate-600 dark:bg-slate-800"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="duration">Durée (minutes)</Label>
                            <div className="flex items-center gap-2">
                                <Clock className="size-4 text-muted-foreground" />
                                <Input
                                    id="duration"
                                    type="number"
                                    placeholder="20"
                                    min="1"
                                    max="120"
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    className="dark:border-slate-600 dark:bg-slate-800"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="category">Catégorie</Label>
                            <Select value={category} onValueChange={setCategory}>
                                <SelectTrigger className="dark:border-slate-600 dark:bg-slate-800">
                                    <SelectValue placeholder="Sélectionner une catégorie" />
                                </SelectTrigger>
                                <SelectContent>
                                    {CATEGORIES.map((cat) => (
                                        <SelectItem key={cat} value={cat}>
                                            {cat}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700">
                            <Plus className="mr-2 size-4" />
                            Ajouter l'exercice
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card className="md:col-span-2">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Bibliothèque d'exercices ({exercises.length})</CardTitle>
                            <CardDescription>Gérez vos exercices d'entraînement</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {exercises.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Plus className="size-12 mx-auto mb-4 opacity-50" />
                            <p>Aucun exercice enregistré</p>
                            <p className="text-sm">Ajoutez votre premier exercice pour commencer</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {CATEGORIES.map((cat) => {
                                const categoryExercises = exercisesByCategory[cat] || [];
                                if (categoryExercises.length === 0) return null;

                                return (
                                    <div key={cat}>
                                        <div className="flex items-center gap-2 mb-3">
                                            <Badge className={CATEGORY_COLORS[cat] || 'bg-gray-500'}>
                                                {cat}
                                            </Badge>
                                            <span className="text-sm text-muted-foreground">
                        ({categoryExercises.length} exercice{categoryExercises.length > 1 ? 's' : ''})
                      </span>
                                        </div>

                                        <div className="space-y-2">
                                            {categoryExercises.map((exercise) => (
                                                <div
                                                    key={exercise.id}
                                                    className="p-4 border rounded-lg bg-card hover:shadow-sm transition-shadow"
                                                >
                                                    {editingId === exercise.id ? (
                                                        <div className="space-y-3">
                                                            <Input
                                                                value={editForm.name || ''}
                                                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                                                placeholder="Nom de l'exercice"
                                                            />
                                                            <Textarea
                                                                value={editForm.description || ''}
                                                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                                                placeholder="Description"
                                                                rows={2}
                                                            />
                                                            <div className="flex gap-2">
                                                                <Input
                                                                    type="number"
                                                                    value={editForm.duration || ''}
                                                                    onChange={(e) => setEditForm({ ...editForm, duration: parseInt(e.target.value) })}
                                                                    placeholder="Durée"
                                                                    className="flex-1"
                                                                />
                                                                <Select
                                                                    value={editForm.category || ''}
                                                                    onValueChange={(val: string) => setEditForm({ ...editForm, category: val })}
                                                                >
                                                                    <SelectTrigger className="flex-1">
                                                                        <SelectValue />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {CATEGORIES.map((cat) => (
                                                                            <SelectItem key={cat} value={cat}>
                                                                                {cat}
                                                                            </SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                            <div className="flex gap-2">
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() => saveEdit(exercise.id)}
                                                                    className="flex-1 bg-orange-600 hover:bg-orange-700"
                                                                >
                                                                    <Check className="size-4 mr-1" />
                                                                    Enregistrer
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={cancelEdit}
                                                                    className="flex-1"
                                                                >
                                                                    <X className="size-4 mr-1" />
                                                                    Annuler
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div className="flex-1 space-y-1">
                                                                <div className="flex items-center gap-2">
                                                                    <span>{exercise.name}</span>
                                                                    <Badge variant="outline" className="text-xs">
                                                                        <Clock className="size-3 mr-1" />
                                                                        {exercise.duration} min
                                                                    </Badge>
                                                                </div>
                                                                {exercise.description && (
                                                                    <p className="text-sm text-muted-foreground">{exercise.description}</p>
                                                                )}
                                                            </div>
                                                            <div className="flex gap-1">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => startEdit(exercise)}
                                                                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                                >
                                                                    <Edit2 className="size-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => onDeleteExercise(exercise.id)}
                                                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                                >
                                                                    <Trash2 className="size-4" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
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