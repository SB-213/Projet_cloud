import { useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Download, Upload, AlertTriangle, RefreshCw } from 'lucide-react';
import { Player, Training, RecurringSchedule, Match, Exercise } from '../App';

interface DataManagementProps {
    players: Player[];
    trainings: Training[];
    schedule: RecurringSchedule;
    matches: Match[];
    exercises: Exercise[];
    onImportData: (data: any) => void;
}

export function DataManagement({ players, trainings, schedule, matches, exercises, onImportData }: DataManagementProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- EXPORT (Sauvegarde) ---
    const handleExport = () => {
        const data = {
            version: '1.0',
            date: new Date().toISOString(),
            players,
            trainings,
            schedule,
            matches,
            exercises
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `coach-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    // --- IMPORT (Restauration) ---
    const handleImportClick = () => {
        if (window.confirm("ATTENTION : L'importation va ÉCRASER toutes les données actuelles. Avez-vous fait une sauvegarde avant ?")) {
            fileInputRef.current?.click();
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target?.result as string;
                const parsedData = JSON.parse(content);

                // Petite vérification basique
                if (!parsedData.players || !parsedData.trainings) {
                    alert("Format de fichier invalide.");
                    return;
                }

                onImportData(parsedData);
                alert("Données restaurées avec succès !");
            } catch (error) {
                console.error(error);
                alert("Erreur lors de la lecture du fichier.");
            }
        };
        reader.readAsText(file);
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleReset = () => {
        if(window.confirm("Êtes-vous SÛR de vouloir tout effacer ? Cette action est irréversible.")) {
            // On envoie des tableaux vides
            onImportData({
                players: [],
                trainings: [],
                matches: [],
                exercises: [],
                schedule: { days: [], startDate: '', endDate: '' }
            });
        }
    }

    return (
        <Card className="border-orange-200 shadow-md">
            <CardHeader className="bg-orange-50/50">
                <CardTitle className="text-orange-800">Sauvegarde & Données</CardTitle>
                <CardDescription>Sécurisez vos données ou transférez-les sur un autre appareil</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
                    <Download className="size-6 text-blue-600 mt-1" />
                    <div>
                        <h4 className="font-bold text-blue-800">Sauvegarder</h4>
                        <p className="text-sm text-blue-600 mb-2">Téléchargez un fichier de sauvegarde sur votre appareil.</p>
                        <Button onClick={handleExport} size="sm" className="bg-blue-600 hover:bg-blue-700">
                            Exporter mes données (.json)
                        </Button>
                    </div>
                </div>

                <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                    <Upload className="size-6 text-green-600 mt-1" />
                    <div>
                        <h4 className="font-bold text-green-800">Restaurer</h4>
                        <p className="text-sm text-green-600 mb-2">Chargez un fichier de sauvegarde.</p>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".json"
                            className="hidden"
                        />
                        <Button onClick={handleImportClick} variant="outline" size="sm" className="border-green-600 text-green-700 hover:bg-green-100">
                            Importer une sauvegarde
                        </Button>
                    </div>
                </div>

                <div className="pt-4 mt-4 border-t">
                    <Button variant="ghost" onClick={handleReset} className="w-full text-red-500 hover:text-red-700 hover:bg-red-50 text-xs">
                        <AlertTriangle className="size-3 mr-1" /> Réinitialiser l'application à zéro
                    </Button>
                </div>

            </CardContent>
        </Card>
    );
}