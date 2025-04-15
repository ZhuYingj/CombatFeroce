/* eslint-disable @typescript-eslint/no-magic-numbers */ // Pour les index et tests
import { TestBed } from '@angular/core/testing';
import { GameLogService } from './game-log.service';
import { JournalEntry } from '@common/interfaces/journal-entry';

describe('GameLogService', () => {
    let service: GameLogService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(GameLogService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should add a new entry', () => {
        const entry: JournalEntry = { timestamp: '12:00:00', message: 'Test entry' };
        service.addEntry(entry);
        expect(service.getEntries('all')).toContain(entry);
    });

    it('should add a start game entry', () => {
        service.addStartGameEntry();
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Debut de la partie');
    });

    it('should add a start combat entry', () => {
        service.addStartCombatEntry(['Player1', 'Player2']);
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Player1 commence le combat avec Player2');
    });

    it('should add an end combat entry', () => {
        service.addEndCombatEntry('Player1');
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Player1 a gagné le combat');
    });

    it('should add a toggled door entry', () => {
        service.addToggledDoorEntry(true);
        let entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Une porte a été ouverte');

        service.addToggledDoorEntry(false);
        entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Une porte a été fermée');
    });

    it('should add a toggled debug mode entry', () => {
        service.addToggledDebugModeEntry(true);
        let entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Mode debug activé');

        service.addToggledDebugModeEntry(false);
        entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Mode debug désactivé');
    });

    it('should add a player quitted entry', () => {
        service.addPlayerQuittedEntry('Player1');
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Player1 a quitté la partie');
    });

    it('should add an end game entry', () => {
        service.addEndGameEntry('Player1', ['Player1', 'Player2']);
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Player1 a gagné la partie. Les joueurs restants sont : Player1, Player2');
    });

    it('should add an evade attempt entry', () => {
        service.addEvadeAttemptEntry('Player1');
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe("Player1 a tenté d'éviter une attaque");
    });

    it('should add an evade success entry', () => {
        service.addEvadeSuccesEntry('Player1');
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Player1 a évité une attaque');
    });

    it('should add an attacker dice roll entry', () => {
        service.addAttakerDiceRollEntry('Player1', 6);
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe("L'attaquant Player1 a lancé le dé et a obtenu 6");
    });

    it('should add a defender dice roll entry', () => {
        service.addDefenderDiceRollEntry('Player2', 4);
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Le defendeur Player2 a lancé le dé et a obtenu 4');
    });

    it('should add a combat result entry', () => {
        service.addCombatResultEntry('Player1', 'Player2', 10);
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Player1 combat a causé 10 de dégâts à Player2');
    });

    it('should filter entries by player name', () => {
        service.addEvadeAttemptEntry('Player1');
        service.addEvadeSuccesEntry('Player2');
        const filteredEntries = service.getEntries('mine', 'Player1');
        expect(filteredEntries.length).toBe(1);
        expect(filteredEntries[0].message).toBe("Player1 a tenté d'éviter une attaque");
    });

    it('should return all entries when filter is "all"', () => {
        service.addStartGameEntry();
        service.addPlayerQuittedEntry('Player1');
        const entries = service.getEntries('all');
        expect(entries.length).toBe(2);
    });

    it('should return filtered entries when filter is "mine" and playerName matches', () => {
        service.addEvadeAttemptEntry('Player1');
        service.addEvadeSuccesEntry('Player2');
        const filteredEntries = service.getEntries('mine', 'Player1');
        expect(filteredEntries.length).toBe(1);
        expect(filteredEntries[0].message).toBe("Player1 a tenté d'éviter une attaque");
    });

    it('should return an empty array when filter is "mine" and playerName does not match any entry', () => {
        service.addEvadeAttemptEntry('Player1');
        const filteredEntries = service.getEntries('mine', 'Player3');
        expect(filteredEntries.length).toBe(0);
    });

    it('should return an empty array when filter is "mine" and no playerName is provided', () => {
        service.addEvadeAttemptEntry('Player1');
        const filteredEntries = service.getEntries('mine');
        expect(filteredEntries.length).toBe(0);
    });

    it('should add an item picked entry', () => {
        service.addItemPickedEntry('Player1', 'Sword');
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Player1 a ramassé Sword');
    });

    it('should add a dice roll entry', () => {
        service.addDiceRollEntry('Player1', 'Player2', 6, 4);
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Player1 a lancé 6 contre Player2 qui a lancé 4, et a cause 2 de dégâts');
        expect(entries[entries.length - 1].players).toEqual(['Player1', 'Player2']);
    });

    it('should add a start turn entry', () => {
        service.addStartTurnEntry('Player1');
        const entries = service.getEntries('all');
        expect(entries[entries.length - 1].message).toBe('Player1 commence son tour');
        expect(entries[entries.length - 1].players).toEqual(['Player1']);
    });
});
