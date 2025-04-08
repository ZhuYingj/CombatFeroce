export interface JournalEntry {
    timestamp: string;
    message: string;
    players?: string[]; // Joueurs impliqués
}
