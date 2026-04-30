export interface Player {
    id: string;
    name: string;
    number: number;
    position: string;
    role?: string;
    rating?: number; // (1, 2 ou 3)
}

export interface Training {
    id: string;
    date: string;
    attendees: string[];
    exercises: string[];
    startTime?: string;
    endTime?: string;
    assignedMaterial?: string[];
    assignedGoals?: string[];
    isCancelled?: boolean;
    teams?: Player[][];
}

export interface RecurringSchedule {
    days: number[];
    startDate: string;
    endDate: string;
}

export interface Match {
    id: string;
    date: string;
    time: string;
    opponent: string;
    location: string;
    isHome: boolean;
    convokedPlayers?: string[];
    rdvTime?: string;
    rdvLocation?: string;
    scoreTeam?: number;
    scoreOpponent?: number;
    scorers?: string[];
    isCancelled?: boolean;
}

export interface Injury {
    id: string;
    playerId: string;
    startDate: string;   // yyyy-MM-dd
    endDate?: string;    // yyyy-MM-dd, vide = toujours blessé
    reason?: string;
}

export interface Exercise {
    id: string;
    name: string;
    description: string;
    duration: number;
    category: string;
}
