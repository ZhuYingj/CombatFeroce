import { Component, inject } from '@angular/core';
import { GameLogService } from '@app/services/game-log.service/game-log.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { JournalEntry } from '@common/interfaces/journal-entry';

@Component({
    selector: 'app-journal',
    imports: [],
    templateUrl: './journal.component.html',
    styleUrl: './journal.component.scss',
})
export class JournalComponent {
    private inGameService = inject(InGameService);
    private gameLogService = inject(GameLogService);

    filter: 'all' | 'mine' = 'all';
    private playerName: string = this.inGameService.selfPlayer?.name || '';

    setFilter(type: 'all' | 'mine') {
        this.filter = type;
    }

    getFilteredEntries(): JournalEntry[] {
        return this.gameLogService.getEntries(this.filter, this.filter === 'mine' ? this.playerName : undefined);
    }
}
