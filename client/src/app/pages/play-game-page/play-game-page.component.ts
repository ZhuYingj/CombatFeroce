import { Component, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AbandonDialogComponent } from '@app/components/abandon-dialog/abandon-dialog.component';
import { GameInfoComponent } from '@app/components/game-info/game-info.component';
import { InventoryComponent } from '@app/components/inventory/inventory.component';
import { PlayMapComponent } from '@app/components/play-map/play-map.component';
import { PlayerInfoComponent } from '@app/components/player-info/player-info.component';
import { PlayerListComponent } from '@app/components/player-list/player-list.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { TURN_TIME } from '@common/constants/constants';
import { FormPlayer } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-play-game-component',
    imports: [PlayMapComponent, PlayerInfoComponent, InventoryComponent, GameInfoComponent, PlayerListComponent, MatButtonModule, MatIconModule],
    templateUrl: './play-game-page.component.html',
    styleUrl: './play-game-page.component.scss',
})
export class PlayGamePageComponent implements OnInit, OnDestroy {
    socketClientService = inject(SocketClientService);
    timeLeft: number;
    playerListSubscription: Subscription;
    readonly dialog: MatDialog = inject(MatDialog);
    inGameService = inject(InGameService);
    private snackBar = inject(MatSnackBar);
    private router = inject(Router);
    battleTimeLeft: number;

    constructor(private matIconReg: MatIconRegistry) {}

    @HostListener('document:keydown.d', ['$event'])
    onToggleDebugMode(event: KeyboardEvent) {
        this.inGameService.toggleDebugMode();
    }

    ngOnInit(): void {
        this.matIconReg.setDefaultFontSetClass('material-symbols-outlined');
        this.inGameService.setBattlesWon();
        this.inGameService.calculateRemainingMovement();
        this.socketClientService.on('updateCountdown', (time: number) => {
            this.timeLeft = time;
        });
        this.socketClientService.on('changeTurn', (player:FormPlayer)=>{
            this.inGameService.currentActivePlayer = player;
            this.openSnackBarPlayerTurn(player.name);
            this.inGameService.calculateRemainingMovement();
            this.inGameService.isInAction = false;
            this.inGameService.remainingActions = 1;
        });
        this.socketClientService.on('initializePlayerOrder', (lobby:Lobby)=>{
            this.inGameService.lobby = lobby;
            this.inGameService.initializeTurnOrder();
            this.openSnackBarPlayerTurn(this.inGameService.currentActivePlayer.name);
        });
        this.socketClientService.on('startBattle', (players: FormPlayer[])=>{
            this.inGameService.inCombatPlayers = players;
            this.inGameService.activeCombatPlayer = players[0];
        });
        this.socketClientService.on('changeCombatTurn', ()=>{ // do in server
            if (this.inGameService.activeCombatPlayer.name === this.inGameService.inCombatPlayers[0].name){
                this.inGameService.activeCombatPlayer = this.inGameService.inCombatPlayers[1];
            }
            else if(this.inGameService.activeCombatPlayer.name === this.inGameService.inCombatPlayers[1].name){
                this.inGameService.activeCombatPlayer = this.inGameService.inCombatPlayers[0];
            }
        });
        this.socketClientService.on('battleCountdown', (timeLeft: number)=>{
            this.battleTimeLeft = timeLeft;
        });
    }
    get isWithinTurnTime(): boolean{
        return this.timeLeft <= TURN_TIME && !(this.timeLeft === 0);
    }
    get isInBattle(): boolean{
        return this.inGameService.inCombatPlayers
        .some((player)=>player.name === this.inGameService.selfPlayer?.name);
    }
    startAction(): void {
        this.inGameService.isInAction = !this.inGameService.isInAction;
    }
    
    endTurn(): void {
        this.socketClientService.send('endTurnEarly', this.inGameService.lobby?.code);
    }
    
    FF(): void {
        const dialogRef = this.dialog.open(AbandonDialogComponent);
        const subscription = dialogRef.componentInstance.abandonEvent.subscribe(() => {
            this.socketClientService.send('guestLeaveLobby', {player: this.inGameService.selfPlayer, lobbyCode: this.inGameService.lobby?.code});
            this.socketClientService.off('updateCountDown');
            this.socketClientService.off('changeTurn');
            this.socketClientService.off('initializePlayerOrder');
            this.router.navigate(['/home']);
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
    openSnackBarPlayerTurn(playerName: string){
        this.snackBar.open(`Le tour est à: ${playerName}`, 'Fermer');
            setTimeout(()=>{
                this.snackBar.dismiss();
            }, 4000);
    }
    attack(){

    }
    evade(){
        
    }
}
