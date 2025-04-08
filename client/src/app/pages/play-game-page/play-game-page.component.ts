/* eslint-disable prettier/prettier */ // Pour des belles fonctions fléchées sans prendre 3 lignes
import { Component, CUSTOM_ELEMENTS_SCHEMA, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AbandonDialogComponent } from '@app/components/abandon-dialog/abandon-dialog.component';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { GameInfoComponent } from '@app/components/game-info/game-info.component';
import { InventoryComponent } from '@app/components/inventory/inventory.component';
import { PlayMapComponent } from '@app/components/play-map/play-map.component';
import { PlayerInfoComponent } from '@app/components/player-info/player-info.component';
import { PlayerListComponent } from '@app/components/player-list/player-list.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { ChooseItemDialogComponent } from '@app/components/choose-item-dialog/choose-item-dialog/choose-item-dialog.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { COUNTDOWN, DEFAULT_MAX_HEALTH, MAX_BATTLES_WON, TIMEOUT_TIME } from '@common/constants/constants';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';
import { Subscription } from 'rxjs';
import { GameItem } from '@app/interfaces/game-item';
import { Tile } from '@common/interfaces/tile';

@Component({
    selector: 'app-play-game-component',
    imports: [
        PlayMapComponent, 
        PlayerInfoComponent, 
        InventoryComponent, 
        GameInfoComponent, 
        PlayerListComponent, 
        MatButtonModule, 
        MatIconModule, 
        ChatBoxComponent
    ],
    templateUrl: './play-game-page.component.html',
    styleUrl: './play-game-page.component.scss',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PlayGamePageComponent implements OnInit, OnDestroy {
    socketClientService = inject(SocketClientService);
    timeLeft: number;
    firstTurn: boolean = true;
    gameDone: boolean = false;
    playerListSubscription: Subscription;
    dialog: MatDialog = inject(MatDialog);
    inGameService = inject(InGameService);
    lobbyService = inject(LobbyService);
    battleTimeLeft: number;
    attackerDiceRoll: number;
    defenderDiceRoll: number;
    private snackBar = inject(MatSnackBar);
    private router = inject(Router);

    constructor(private matIconReg: MatIconRegistry) {}

    get activePlayerName(): string {
        if (this.inGameService.currentActivePlayer) {
            return this.inGameService.currentActivePlayer.name;
        }
        return '';
    }
    get isWithinTurnTime(): boolean {
        return this.timeLeft <= 30 && !(this.timeLeft === 0);
    }
    get isInBattle(): boolean {
        return this.inGameService.inCombatPlayers.some((player) => player.name === this.inGameService.selfPlayer?.name);
    }
    get actionEndTurnButtonsDisabled(){
        return this.activePlayerName !== this.inGameService.selfPlayer?.name || !this.isWithinTurnTime || this.inGameService.isInCombat;
    }
    @HostListener('document:keydown.d', ['$event'])
    onToggleDebugMode() {
        this.inGameService.toggleDebugMode();
    }

    ngOnInit(): void {
        this.inGameService.transformRandomObjects(this.inGameService.lobby!.game);
        this.resetBattlesWon();
        this.matIconReg.setDefaultFontSetClass('material-symbols-outlined');
        this.inGameService.resetPlayerStats();
        this.inGameService.calculateRemainingMovement();
        this.inGameService.setIceEffect();
        this.inGameService.getStartPointTile();
        this.socketClientService.on('updateCountdown', (time: number) => {
            this.timeLeft = time;
        });
        this.socketClientService.on('changeTurn', (player: FormPlayer) => {
            this.inGameService.currentActivePlayer = player;
            this.openSnackBarPlayerTurn(player.name);
            this.inGameService.calculateRemainingMovement();
            this.inGameService.isInAction = false;
            this.inGameService.remainingActions = 1;
            this.firstTurn = false;
        });
        this.socketClientService.on('initializePlayerOrder', (lobby: Lobby) => {
            this.inGameService.lobby = lobby;
            if (this.inGameService.selfPlayer) {
                this.inGameService.selfPlayer.baseStats = this.inGameService.selfPlayer.stats;
            }
            this.inGameService.initializeTurnOrder();
            for (const player of this.inGameService.playerOrder) {
                player.stats.battlesWon = 0;
            }
            this.openSnackBarPlayerTurn(this.inGameService.currentActivePlayer.name);
           
        });
        this.socketClientService.on('startBattle', (players: FormPlayer[]) => {
            this.inGameService.inCombatPlayers = players;
            this.inGameService.activeCombatPlayer = players[0];
            this.inGameService.lobby?.players.forEach((player) => {
                if (players.some((combatPlayer) => combatPlayer.name === player.name) && player.stats.battleCount) {
                    player.stats.battleCount++;
                }});
        });
        this.socketClientService.on('changeCombatTurn', () => {
            if (this.inGameService.activeCombatPlayer.name === this.inGameService.inCombatPlayers[0].name) {
                this.inGameService.activeCombatPlayer = this.inGameService.inCombatPlayers[1];
            } else if (this.inGameService.activeCombatPlayer.name === this.inGameService.inCombatPlayers[1].name) {
                this.inGameService.activeCombatPlayer = this.inGameService.inCombatPlayers[0];
            }
            if (this.inGameService.selfPlayer?.name === this.inGameService.activeCombatPlayer.name) {
                if (this.inGameService.selfPlayer.inventory?.find(item => item.id === 6)) {
                    this.inGameService.evadeAttemptsRemaining++;
                }
                this.socketClientService.send('currentEvadeNumber', {lobbyCode: this.inGameService.lobby?.code, evadeNb: this.inGameService.evadeAttemptsRemaining});
            }
        });
        this.socketClientService.on('battleCountdown', (timeLeft: number) => {
            this.battleTimeLeft = timeLeft;
            if (this.battleTimeLeft === 0 && this.inGameService.selfPlayer?.name === this.inGameService.activeCombatPlayer.name) {
                this.attack();
            } 
        });
        this.socketClientService.on('diceResults', (results: { damageRoll: number; defenseRoll: number }) => {
            this.attackerDiceRoll = results.damageRoll;
            this.defenderDiceRoll = results.defenseRoll;
        });
        this.socketClientService.on('damageResult', (result: { damage: number; defender: FormPlayer }) => {
            if (result.damage > 0 && result.defender.name === this.inGameService.selfPlayer?.name) {
                this.changePlayerAnimation('hurt.gif');
                this.inGameService.selfPlayer.stats.health -= result.damage;
                if (this.inGameService.selfPlayer.stats.health <= 0) {
                    const winnerPlayer = this.inGameService.inCombatPlayers.find((player) => player.name !== this.inGameService.selfPlayer?.name);
                    this.socketClientService.send('endCombat', { lobbyCode: this.inGameService.lobby?.code, winner: winnerPlayer });
                }
            } else if (result.damage > 0 && result.defender.name !== this.inGameService.selfPlayer?.name) {
                const otherPlayer = this.inGameService.inCombatPlayers.find(player => player.name !== this.inGameService.selfPlayer?.name);
                if (otherPlayer) {
                    otherPlayer.stats.health -= result.damage;
                }
            }
        });
        this.socketClientService.on('combatResult', (winnerName: string) => {
            if (winnerName === '') {
                this.snackBar.open('Évasion réussie', 'Fermer');
                setTimeout(() => { this.snackBar.dismiss(); }, TIMEOUT_TIME);
            } else {
                if (this.inGameService.selfPlayer?.name === winnerName) {
                    this.snackBar.open('Vous avez remporté le combat', 'Fermer');
                    this.socketClientService.send('updatePlayerWinStats', { lobbyCode: this.inGameService.lobby?.code, player: this.inGameService.selfPlayer?.name });
                    if (this.inGameService.selfPlayer?.stats.battlesWon !== undefined) {
                        this.inGameService.selfPlayer.stats.battlesWon++;

                        if (this.inGameService.selfPlayer.stats.battlesWon >= MAX_BATTLES_WON) {
                            this.socketClientService.send('gameOverWin', { lobbyCode: this.inGameService.lobby?.code, winnerName });
                        }
                    }
                    setTimeout(() => { this.snackBar.dismiss(); }, TIMEOUT_TIME);
                } else if (this.inGameService.inCombatPlayers.some((player) => player.name === this.inGameService.selfPlayer?.name)) {
                    if (this.inGameService.currentActivePlayer.name === this.inGameService.selfPlayer?.name) {
                        this.endTurn();
                    }
                    this.changePlayerAnimation('idle.gif');
                    this.movePlayerBackToStart();
                    this.socketClientService.send('updatePlayerLostStats', { lobbyCode: this.inGameService.lobby?.code, player: this.inGameService.selfPlayer?.name });
                    this.snackBar.open('Vous avez perdu le combat', 'Fermer');

                    setTimeout(() => { this.snackBar.dismiss(); }, TIMEOUT_TIME);
                }
                const playerToUpdate = this.inGameService.playerOrder.find((player) => player.name === winnerName);
                if (playerToUpdate?.stats.battlesWon !== undefined) {
                    playerToUpdate.stats.battlesWon++;
                }
            }
            if (this.inGameService.selfPlayer) {
                this.inGameService.selfPlayer.stats.health = this.inGameService.selfPlayer.stats.maxHealth ?? DEFAULT_MAX_HEALTH;
            }
            this.inGameService.isInAction = false;
            this.inGameService.evadeAttemptsRemaining = 2;
            this.inGameService.inCombatPlayers = [];
        });
        this.socketClientService.on('evadeResult', (result: boolean) => {
            if (result && this.inGameService.selfPlayer?.name === this.inGameService.activeCombatPlayer.name) {
                this.socketClientService.send('updatePlayerEvadeStats', { lobbyCode: this.inGameService.lobby?.code, player: this.inGameService.selfPlayer?.name });                
                this.socketClientService.send('endCombat', { lobbyCode: this.inGameService.lobby?.code });
            }
        });
        this.socketClientService.on('gameWinner', (info: { lobbyCode: string; winnerName: string }) => {
            this.gameDone = true;
            this.snackBar.open(`Le gagnant est: ${info.winnerName}`, 'Fermer');
            setTimeout(() => {
                this.router.navigate(['/statistics'], { queryParams: { lobbyCode: info.lobbyCode } });
            }, COUNTDOWN);
        });
        this.socketClientService.on('playerCollectedItem', (data: { playerName: string; updatedInventory: GameItem[]; updatedTile: Tile; newItem: GameItem }) => {
            const { playerName, updatedInventory, updatedTile, newItem } = data;
        
            if (playerName === this.inGameService.selfPlayer?.name) {
                this.inGameService.selfPlayer.inventory = updatedInventory?.filter(item => !!item) ?? [];                
                    if (this.inGameService.selfPlayer?.stats) {
                        if (this.inGameService.selfPlayer?.stats?.totalItemsPicked !== undefined) {
                            this.inGameService.selfPlayer.stats.totalItemsPicked++;
                        }
                    }
                
                this.applyAllItemEffects(this.inGameService.selfPlayer, this.inGameService.activeCombatPlayer);
            }
            const tileToUpdate = this.inGameService.lobby?.game.map.find(t => t.id === updatedTile.id);
            if (tileToUpdate) {
                tileToUpdate.object = updatedTile.object;
                tileToUpdate.hasObject = updatedTile.hasObject;
            }
            
            console.log(newItem);
        });
        
        this.socketClientService.on('chooseItemToDrop', (data: { newItem: any; inventory: any; tile: any }) => {
            const { newItem, inventory, tile } = data;            
            this.dialog.open(ChooseItemDialogComponent, {
                data: { newItem, inventory, tile },
            }).afterClosed().subscribe((droppedItemId: number | undefined) => {
                if (droppedItemId !== undefined) {
                    this.socketClientService.send('dropItem', {
                        playerName: this.inGameService.selfPlayer?.name,
                        droppedItemId, 
                        newItem,       
                        tile,         
                        lobbyCode: this.inGameService.lobby?.code,
                    });
                }
            });
        }
        );            
        this.handleGuestLeftGame();
        
    }
    resetPlayerEffects(player: FormPlayer): void {
        const base = player.baseStats;
        if (!base) return;
    
        player.stats.attack = base.attack;
        player.stats.defense = base.defense;
        player.stats.speed = base.speed;
        player.stats.health = base.health;
        player.hasCrystal = false;
        this.inGameService.evadeAttemptsRemaining = 2;

    }
    
    
    applyAllItemEffects(player: FormPlayer,opponent: FormPlayer) {
        this.resetPlayerEffects(player);
        for (const item of player.inventory ?? []) {
            this.applyItemEffect(item, player,opponent);
        }
    }
    applyItemEffect(item: GameItem, player: FormPlayer,opponent: FormPlayer): void {
        switch (item.id) {
            case 1: // Potion
                player.stats.speed += 2;
                player.stats.health -= 1;
                break;
            case 2: // Bouclier
                player.stats.defense += 2;                  
                player.stats.speed -= 1;
                break;
            case 3: // Clé 
                if (player.stats.battlesWon !== undefined &&
                    opponent?.stats?.battlesWon !== undefined &&
                    opponent.stats.battlesWon > player.stats.battlesWon) {
                    player.stats.attack += 1;
                }
                break;
            case 4: // Épée
                const currentTile = this.inGameService.lobby?.game.map.find(
                    (t) => t.player?.name === player.name
                );
                if (currentTile?.type === TileTypes.Water) {
                    player.stats.attack += 2;
                }
                break;
            case 5: // Crystal
                player.hasCrystal = true;
                break;
            default:
                break; 
            }
    }  
    startAction(): void {
        this.changePlayerAnimation('doing.gif');
        this.inGameService.isInAction = !this.inGameService.isInAction;
    }

    endTurn(): void {
        this.socketClientService.send('endTurnEarly', this.inGameService.lobby?.code);
    }

    forfeit(): void {
        const dialogRef = this.dialog.open(AbandonDialogComponent);
        const subscription = dialogRef.componentInstance.abandonEvent.subscribe(() => { this.cleanup(); });
        dialogRef.afterClosed().subscribe(() => {
            subscription.unsubscribe();
        });
    }

    ngOnDestroy(): void {
        if (this.playerListSubscription) this.playerListSubscription.unsubscribe();
        this.socketClientService.off('updateCountDown');
        this.socketClientService.off('changeTurn');
        this.socketClientService.off('changeCombatTurn');
        this.socketClientService.off('battleCountdown');
        this.socketClientService.off('initializePlayerOrder');
        this.socketClientService.off('guestLeftGame');
        this.socketClientService.off('diceResults');
        this.socketClientService.off('damageResult');
        this.socketClientService.off('combatResult');
        this.socketClientService.off('evadeResult');
        this.socketClientService.off('gameWinner');
    }

    private movePlayerBackToStart(){
        const currentTile = this.inGameService.lobby?.game.map.find((tile) => tile.player?.name === this.inGameService.selfPlayer?.name)
        if (this.inGameService.startPointTile?.position === currentTile?.position){
            return;
        }
        if (!this.inGameService.startPointTile?.player) {
            this.socketClientService.send('teleportPlayer', { path: [currentTile, this.inGameService.startPointTile], lobbyCode: this.inGameService.lobby?.code })
        } else if (this.inGameService.startPointTile && this.inGameService.lobby?.game.map) {
            const adjacentToStart = this.inGameService.getAdjacentTiles(this.inGameService.startPointTile, this.inGameService.lobby?.game.map)
            for (const tile of adjacentToStart){
                if (!tile.player){
                    this.socketClientService.send('teleportPlayer', { path: [currentTile, tile], lobbyCode: this.inGameService.lobby?.code })
                    return;
                }
            }
        }
    }

    openSnackBarPlayerTurn(playerName: string) {
        this.snackBar.open(`Le tour est à: ${playerName}`, 'Fermer', { panelClass: ['custom-snackbar']});
        setTimeout(() => {
            this.snackBar.dismiss();
        }, TIMEOUT_TIME);
    }

    attack() {
        const enemy = this.inGameService.inCombatPlayers.find((player) => player.name !== this.inGameService.selfPlayer?.name);
        if (enemy) {
            const enemyTileType = this.inGameService.lobby?.game.map.find((tile) => tile.player?.name === enemy.name)?.type;
            if (enemyTileType === TileTypes.Ice) {
                const enemyClone = { ...enemy };
                enemyClone.stats.attack -= 2;
                enemyClone.stats.defense -= 2;
                this.socketClientService.send('rollDices', {
                    attacker: this.inGameService.selfPlayer,
                    defender: enemyClone,
                    lobbyCode: this.inGameService.lobby?.code,
                    isDebug: this.inGameService.isDebugMode,
                });
            } else {
                this.socketClientService.send('rollDices', {
                    attacker: this.inGameService.selfPlayer,
                    defender: enemy,
                    lobbyCode: this.inGameService.lobby?.code,
                    isDebug: this.inGameService.isDebugMode,
                });
            }
            this.changePlayerAnimation('attack.gif');
            this.socketClientService.send('endCombatTurn', this.inGameService.lobby?.code);
        }
    }

    evade() {
        if (this.inGameService.evadeAttemptsRemaining > 0) {
            this.inGameService.evadeAttemptsRemaining--;
            this.changePlayerAnimation('evade.gif');
            this.socketClientService.send('evade', this.inGameService.lobby?.code);
            this.socketClientService.send('endCombatTurn', this.inGameService.lobby?.code);
        }
    }

    updateTypingStatus(status: boolean) {
        this.inGameService.isTyping = status;
    }

    private handleGuestLeftGame() {
        this.socketClientService.on('guestLeftGame', ({ player }: { player: FormPlayer }) => {
            if ( this.inGameService.lobby?.host === player.name) {
                if ( this.inGameService.isDebugMode) {
                    this.inGameService.isDebugMode = false;
                }
            }
            
            if(this.inGameService.inCombatPlayers.some((p) => (p.name === this.inGameService.selfPlayer?.name && p.name !== player.name))) {
                this.socketClientService.send('endCombat', { lobbyCode: this.inGameService.lobby?.code, winner: this.inGameService.selfPlayer });
            }

            if ( this.inGameService.numberOfPlayers === 1) {
                this.dialog.open(PopupDialogComponent, { data: 'Vous etes le dernier joueur dans la partie' });
                this.router.navigate(['/home']);
                this.inGameService.clearData();
            }
        });
    }

    private resetBattlesWon(): void {
        if (this.inGameService.selfPlayer) this.inGameService.selfPlayer.stats.battlesWon = 0;
    }

    private changePlayerAnimation(animationPath: string){
        const selfTile = this.inGameService.lobby?.game.map.find((t)=>t.player?.name === this.inGameService.selfPlayer?.name);
        this.socketClientService.send('changePlayerAnimation', { lobbyCode: this.inGameService.lobby?.code, tile: selfTile, animation: animationPath });
        setTimeout(() => {
            this.socketClientService.send('changePlayerAnimation', { lobbyCode: this.inGameService.lobby?.code, tile: selfTile, animation: 'idle.gif' });
        }, 500);
    }

    private cleanup() {
        if (this.inGameService.selfPlayer && this.inGameService.lobby?.code) {
            this.lobbyService.kickPlayer(this.inGameService.lobby.code, this.inGameService.selfPlayer).subscribe({
                next: () => {
                    this.socketClientService.send('guestLeaveLobby', { player: this.inGameService.selfPlayer, lobbyCode: this.inGameService.lobby?.code });
                    this.inGameService.clearData();
                },
            });
        }
        this.router.navigate(['/home']);
    }
}