import { Component, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { AbandonDialogComponent } from '@app/components/abandon-dialog/abandon-dialog.component';
import { PlayMapComponent } from '@app/components/play-map/play-map.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { Subscription } from 'rxjs';
import { GameInfoComponent } from '../../components/game-info/game-info.component';
import { InventoryComponent } from '../../components/inventory/inventory.component';
import { PlayerInfoComponent } from '../../components/player-info/player-info.component';
import { PlayerListComponent } from '../../components/player-list/player-list.component';
import { FormPlayer, Stats } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';

@Component({
    selector: 'app-play-game-component',
    imports: [PlayMapComponent, PlayerInfoComponent, InventoryComponent, GameInfoComponent, PlayerListComponent, MatButtonModule, MatIconModule],
    templateUrl: './play-game-page.component.html',
    styleUrl: './play-game-page.component.scss',
})
export class PlayGamePageComponent implements OnInit, OnDestroy {
    socketClientService = inject(SocketClientService);

    gameInfo: unknown; // add interface and subscription/socket
    playerInfo: FormPlayer; // add interface and subscription/socket
    currentPlayerName: string;
    timeLeft: number;
    playerListSubscription: Subscription;

    readonly dialog: MatDialog = inject(MatDialog);
    inGameService = inject(InGameService);

    tempPlayer: FormPlayer = { name: 'smolder', imageAvatarUrl: '../assets/avatar1.jpg', stats: {} as Stats, dice4Value: '', dice6Value: '' };
    constructor(private matIconReg: MatIconRegistry) {}
    
    

    @HostListener('document:keydown.d', ['$event'])
        onToggleDebugMode(event: KeyboardEvent) { 
          this.inGameService.toggleDebugMode();
        }
    
    ngOnInit(): void {
        this.matIconReg.setDefaultFontSetClass('material-symbols-outlined');
        this.inGameService.setBattlesWon();
        this.inGameService.calculateRemainingMouvement();
        
        this.socketClientService.on('updateCurrentPlayer', (playerName: string)=>{
            this.currentPlayerName = playerName;
        });
        this.socketClientService.on('updateCountdown', (time: number)=>{
            this.timeLeft = time;
        });
        
        this.socketClientService.on('initializePlayerOrder', (lobby:Lobby)=>{
            this.inGameService.lobby = lobby;
            this.inGameService.initializeTurnOrder();
        });
        this.socketClientService.on('changeTurn', (currentPlayer: FormPlayer)=>{
            this.inGameService.currentActivePlayer = currentPlayer;
            console.log(this.inGameService.currentActivePlayer);
        });
        this.socketClientService.on('hostQuit', ()=>{
            location.reload();
        });
    }

    confirmAction(): void {}
    endTurn(): void {}
    FF(): void {
        const dialogRef = this.dialog.open(AbandonDialogComponent);
        const subscription = dialogRef.componentInstance.abandonEvent.subscribe(() => {
            location.reload();
        });
        dialogRef.afterClosed().subscribe(() => {
            subscription.unsubscribe();
        });
    }

    ngOnDestroy(): void {
        if (this.playerListSubscription) this.playerListSubscription.unsubscribe();
    }
}
