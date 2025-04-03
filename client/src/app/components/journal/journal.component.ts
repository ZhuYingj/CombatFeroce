import { Component, inject, OnInit } from '@angular/core';
import { GameLogService } from '@app/services/game-log.service/game-log.service';

@Component({
  selector: 'app-journal',
  imports: [],
  templateUrl: './journal.component.html',
  styleUrl: './journal.component.scss'
})
export class JournalComponent implements OnInit {
  filter: 'all' | 'mine' = 'all';

  gameLogService = inject(GameLogService);

  ngOnInit() {
    // const timestamp = new Date();
    // const formattedTimestamp = timestamp.toLocaleTimeString('en-US', { hour12: false });
    // this.gameLogService.addEntry({
    //   timestamp: formattedTimestamp,
    //   message: 'Game started',
    //   players: ['Player1', 'Player2']
    // });
  }

  setFilter(type: 'all' | 'mine') {
    this.filter = type;
  }
}
