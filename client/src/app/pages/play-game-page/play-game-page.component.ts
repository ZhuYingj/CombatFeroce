import { Component, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { AbandonDialogComponent } from '@app/components/abandon-dialog/abandon-dialog.component';
import { PlayMapComponent } from '@app/components/play-map/play-map.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FormPlayer, Stats } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';
import { Subscription } from 'rxjs';
import { GameInfoComponent } from '@app/components/game-info/game-info.component';
import { InventoryComponent } from '@app/components/inventory/inventory.component';
import { PlayerInfoComponent } from '@app/components/player-info/player-info.component';
import { PlayerListComponent } from '@app/components/player-list/player-list.component';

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
        this.socketClientService.on('updateCurrentPlayer', (playerName: string) => {
            this.currentPlayerName = playerName;
        });
        this.socketClientService.on('updateCountdown', (time: number) => {
            this.timeLeft = time;
        });
        
        this.socketClientService.on('changeTurn', (player:FormPlayer)=>{
            this.inGameService.currentActivePlayer = player;
        });
        this.socketClientService.on('initializePlayerOrder', (lobby:Lobby)=>{
            this.inGameService.lobby = lobby;
            this.inGameService.initializeTurnOrder();
        });

        console.log(this.inGameService.getReachableTiles());
    }

    confirmAction(): void {}

    endTurn(): void {
        this.socketClientService.send('endTurnEarly', this.inGameService.lobby?.code);
    }
    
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

    get activePlayerName(): string{
        if (this.inGameService.currentActivePlayer){
            return this.inGameService.currentActivePlayer.name;
        }
        return '';
    }
}
