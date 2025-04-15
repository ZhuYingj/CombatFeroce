import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JournalComponent } from './journal.component';
import { GameLogService } from '@app/services/game-log.service/game-log.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { JournalEntry } from '@common/interfaces/journal-entry';

describe('JournalComponent', () => {
    let component: JournalComponent;
    let fixture: ComponentFixture<JournalComponent>;
    let mockGameLogService: jasmine.SpyObj<GameLogService>;
    let mockInGameService: jasmine.SpyObj<InGameService>;

    beforeEach(async () => {
        mockGameLogService = jasmine.createSpyObj('GameLogService', ['getEntries']);
        mockInGameService = jasmine.createSpyObj('InGameService', [], { selfPlayer: { name: 'Player1' } });

        await TestBed.configureTestingModule({
            imports: [JournalComponent],
            providers: [
                { provide: GameLogService, useValue: mockGameLogService },
                { provide: InGameService, useValue: mockInGameService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(JournalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set filter to "all"', () => {
        component.setFilter('all');
        expect(component.filter).toBe('all');
    });

    it('should set filter to "mine"', () => {
        component.setFilter('mine');
        expect(component.filter).toBe('mine');
    });

    it('should return all entries when filter is "all"', () => {
        const mockEntries: JournalEntry[] = [
            { timestamp: '12:00:00', message: 'Test entry 1' },
            { timestamp: '12:01:00', message: 'Test entry 2' },
        ];
        mockGameLogService.getEntries.and.returnValue(mockEntries);

        component.setFilter('all');
        const entries = component.getFilteredEntries();
        expect(entries).toEqual(mockEntries);
        expect(mockGameLogService.getEntries).toHaveBeenCalledWith('all', undefined);
    });

    it('should return filtered entries when filter is "mine"', () => {
        const mockEntries: JournalEntry[] = [{ timestamp: '12:00:00', message: 'Test entry 1', players: ['Player1'] }];
        mockGameLogService.getEntries.and.returnValue(mockEntries);

        component.setFilter('mine');
        const entries = component.getFilteredEntries();
        expect(entries).toEqual(mockEntries);
        expect(mockGameLogService.getEntries).toHaveBeenCalledWith('mine', 'Player1');
    });

    it('should return an empty array when no entries match the filter', () => {
        mockGameLogService.getEntries.and.returnValue([]);

        component.setFilter('mine');
        const entries = component.getFilteredEntries();
        expect(entries).toEqual([]);
        expect(mockGameLogService.getEntries).toHaveBeenCalledWith('mine', 'Player1');
    });

    it('should initialize playerName with the name of selfPlayer from InGameService', () => {
        expect(component['playerName']).toBe('Player1');
    });

    it('should initialize playerName with an empty string if selfPlayer is undefined', async () => {
        // Override the provider BEFORE the TestBed is instantiated
        await TestBed.resetTestingModule(); // Reset the TestBed to allow reconfiguration
        mockInGameService = jasmine.createSpyObj('InGameService', [], { selfPlayer: undefined });

        await TestBed.configureTestingModule({
            imports: [JournalComponent],
            providers: [
                { provide: GameLogService, useValue: mockGameLogService },
                { provide: InGameService, useValue: mockInGameService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(JournalComponent);
        component = fixture.componentInstance;

        expect(component['playerName']).toBe('');
    });
});
