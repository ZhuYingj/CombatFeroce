import { Injectable } from '@angular/core';
import { JournalEntry } from '@common/interfaces/journal-entry';

@Injectable({
    providedIn: 'root',
})
export class GameLogService {
    private entries: JournalEntry[] = [];

    addEntry(entry: JournalEntry) {
        this.entries.push(entry);
    }

    addStartGameEntry() {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: 'Debut de la partie',
        });
    }

    addStartTurnEntry(playerName: string) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${playerName} commence son tour`,
            players: [playerName],
        });
    }

    addStartCombatEntry(playerNames: string[]) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${playerNames[0]} commence le combat avec ${playerNames[1]}`,
        });
    }

    addEndCombatEntry(winner: string) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${winner} a gagné le combat`,
        });
    }

    addToggledDoorEntry(isToggledOn: boolean) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: isToggledOn ? 'Une porte a été ouverte' : 'Une porte a été fermée',
        });
    }

    addToggledDebugModeEntry(isDebugMode: boolean) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: isDebugMode ? 'Mode debug activé' : 'Mode debug désactivé',
        });
    }

    addPlayerQuittedEntry(playerName: string) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${playerName} a quitté la partie`,
        });
    }

    addEndGameEntry(winnerName: string, activePlayerNames: string[]) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${winnerName} a gagné la partie. Les joueurs restants sont : ${activePlayerNames.join(', ')}`,
        });
    }

    addEvadeAttemptEntry(playerName: string) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${playerName} a tenté d'éviter une attaque`,
            players: [playerName],
        });
    }

    addEvadeSuccesEntry(playerName: string) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${playerName} a évité une attaque`,
            players: [playerName],
        });
    }

    addAttakerDiceRollEntry(playerName: string, diceValue: number) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `L'attaquant ${playerName} a lancé le dé et a obtenu ${diceValue}`,
            players: [playerName],
        });
    }

    addDefenderDiceRollEntry(playerName: string, diceValue: number) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `Le defendeur ${playerName} a lancé le dé et a obtenu ${diceValue}`,
            players: [playerName],
        });
    }

    addDiceRollEntry(attackerName: string, defenderName: string, attackDiceValue: number, defenseDiceValue: number) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${attackerName} a lancé ${attackDiceValue} contre ${defenderName} qui a lancé ${defenseDiceValue}, et a cause ${
                attackDiceValue - defenseDiceValue
            } de dégâts`,
            players: [attackerName, defenderName],
        });
    }

    addCombatResultEntry(attackerName: string, defenderName: string, damage: number) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${attackerName} combat a causé ${damage} de dégâts à ${defenderName}`,
            players: [attackerName, defenderName],
        });
    }

    addItemPickedEntry(playerName: string, itemName: string) {
        const timestamp = this.formatedDate();
        this.addEntry({
            timestamp,
            message: `${playerName} a ramassé ${itemName}`,
            players: [playerName],
        });
    }

    formatedDate(): string {
        return new Date().toLocaleTimeString('en-US', { hour12: false });
    }

    getEntries(filter: 'all' | 'mine', playerName?: string): JournalEntry[] {
        return filter === 'all' ? this.entries : this.entries.filter((entry) => entry.players?.includes(playerName || ''));
    }
}
