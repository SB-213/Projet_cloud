import { Activity, Shield, CircleDot, ArrowUpCircle } from 'lucide-react';

export const STORAGE_KEYS = {
    players: 'coachAppPlayers',
    trainings: 'coachAppTrainings',
    schedule: 'coachAppSchedule',
    matches: 'coachAppMatches',
    exercises: 'coachAppExercises',
    injuries: 'coachAppInjuries',
};

export const POSITIONS = ['Gardien', 'Défenseur', 'Milieu', 'Attaquant'];

export const CATEGORIES = [
    'Échauffement',
    'Technique',
    'Tactique',
    'Physique',
    'Jeu',
    'Récupération',
];

export const POSITION_COLORS: Record<string, string> = {
    'Gardien': 'bg-yellow-500',
    'Défenseur': 'bg-blue-500',
    'Milieu': 'bg-green-500',
    'Attaquant': 'bg-red-500',
};

export const CATEGORY_COLORS: Record<string, string> = {
    'Échauffement': 'bg-orange-500',
    'Technique': 'bg-blue-500',
    'Tactique': 'bg-purple-500',
    'Physique': 'bg-red-500',
    'Jeu': 'bg-green-500',
    'Récupération': 'bg-cyan-500',
};

export const POSITION_ORDER = ['Gardien', 'Défenseur', 'Milieu', 'Attaquant'];

export const POSITION_CONFIG: Record<string, { color: string, bg: string, icon: any }> = {
    'Gardien': { color: 'text-yellow-700', bg: 'bg-yellow-50', icon: Shield },
    'Défenseur': { color: 'text-blue-700', bg: 'bg-blue-50', icon: CircleDot },
    'Milieu': { color: 'text-emerald-700', bg: 'bg-emerald-50', icon: Activity },
    'Attaquant': { color: 'text-rose-700', bg: 'bg-rose-50', icon: ArrowUpCircle },
};

export const ROLES_BY_POSITION: Record<string, string[]> = {
    'Gardien': ['Gardien'],
    'Défenseur': ['Central', 'Latéral', 'Piston'],
    'Milieu': ['Défensif', 'Relayeur', 'Offensif', 'Ailier'],
    'Attaquant': ['Buteur', 'Ailier', 'Faux 9', 'Second attaquant'],
};

export const DAYS_OF_WEEK = [
    { value: 1, label: 'Lundi' },
    { value: 2, label: 'Mardi' },
    { value: 3, label: 'Mercredi' },
    { value: 4, label: 'Jeudi' },
    { value: 5, label: 'Vendredi' },
    { value: 6, label: 'Samedi' },
    { value: 0, label: 'Dimanche' },
];
