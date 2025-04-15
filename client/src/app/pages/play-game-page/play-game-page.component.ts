/* eslint-disable prettier/prettier */ // Pour des belles fonctions fléchées sans prendre 3 lignes
/* eslint-disable @typescript-eslint/no-magic-numbers */ // Pour les id des items
import { Component, CUSTOM_ELEMENTS_SCHEMA, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AbandonDialogComponent } from '@app/components/abandon-dialog/abandon-dialog.component';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { ChooseItemDialogComponent } from '@app/components/choose-item-dialog/choose-item-dialog/choose-item-dialog.component';
import { GameInfoComponent } from '@app/components/game-info/game-info.component';
import { InventoryComponent } from '@app/components/inventory/inventory.component';
import { PlayMapComponent } from '@app/components/play-map/play-map.component';
import { PlayerInfoComponent } from '@app/components/player-info/player-info.component';
import { PlayerListComponent } from '@app/components/player-list/player-list.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';

import { GameLogService } from '@app/services/game-log.service/game-log.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { COUNTDOWN, DEFAULT_MAX_HEALTH, MAX_BATTLES_WON, TIME_PER_TURN, TIMEOUT_TIME } from '@common/constants/constants';
import { GameItemTypes } from '@common/enums/game-item-types';
import { GameMode } from '@common/enums/game-mode';
import { SocketEvents } from '@common/enums/socket-event';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer } from '@common/interfaces/form-player';
import { GameItem } from '@common/interfaces/game-item';
import { Lobby } from '@common/interfaces/lobby';
import { Tile } from '@common/interfaces/tile';
import { Subscription } from 'rxjs';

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
    timeLeft: number;
    firstTurn: boolean = true;
    gameDone: boolean = false;
    inGameService = inject(InGameService);
    lobbyService = inject(LobbyService);
    battleTimeLeft: number;
    attackerDiceRoll: number;
    defenderDiceRoll: number;
    private playerListSubscription: Subscription;
    private socketClientService = inject(SocketClientService);
    private dialog: MatDialog = inject(MatDialog);
    private snackBar = inject(MatSnackBar);
    private router = inject(Router);
    private gameLogService = inject(GameLogService);
    private matIconReg = inject(MatIconRegistry);

    get activePlayerName(): string {
        if (this.inGameService.currentActivePlayer) {
            return this.inGameService.currentActivePlayer.name;
        }
        return '';
    }
    get isWithinTurnTime(): boolean {
        return this.timeLeft <= TIME_PER_TURN && !(this.timeLeft === 0);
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
        this.setupInitialGameState();
        this.registerSocketEvents();
        this.handleGuestLeftGame(); 
    }

    startAction(): void {
        this.changePlayerAnimation('doing.gif');
        this.inGameService.isInAction = !this.inGameService.isInAction;
    }

    endTurn(): void {
        this.socketClientService.send(SocketEvents.EndTurnEarly, this.inGameService.lobby?.code);
    }

    forfeit(): void {
        const dialogRef = this.dialog.open(AbandonDialogComponent);
        const subscription = dialogRef.componentInstance.abandonEvent.subscribe(() => { this.cleanup(); });
        dialogRef.afterClosed().subscribe(() => {
            subscription.unsubscribe();
        });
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
                this.socketClientService.send(SocketEvents.RollDices, {
                    attacker: this.inGameService.selfPlayer,
                    defender: enemyClone,
                    lobbyCode: this.inGameService.lobby?.code,
                    isDebug: this.inGameService.isDebugMode,
                });
            } else {
                this.socketClientService.send(SocketEvents.RollDices, {
                    attacker: this.inGameService.selfPlayer,
                    defender: enemy,
                    lobbyCode: this.inGameService.lobby?.code,
                    isDebug: this.inGameService.isDebugMode,
                });
            }
            this.changePlayerAnimation('attack.gif');
            this.socketClientService.send(SocketEvents.EndCombatTurn, this.inGameService.lobby?.code);
        }
    }

    evade() {
        if (this.inGameService.evadeAttemptsRemaining > 0) {
            this.inGameService.evadeAttemptsRemaining--;
            this.changePlayerAnimation('evade.gif');
            this.socketClientService.send(SocketEvents.Evade, this.inGameService.lobby?.code);
            this.socketClientService.send(SocketEvents.EndCombatTurn, this.inGameService.lobby?.code);
        }
    }

    updateTypingStatus(status: boolean) {
        this.inGameService.isTyping = status;
    }

    ngOnDestroy(): void {
        if (this.playerListSubscription) this.playerListSubscription.unsubscribe();
        this.socketClientService.off(SocketEvents.UpdateCountdown);
        this.socketClientService.off(SocketEvents.ChangeTurn);
        this.socketClientService.off(SocketEvents.ChangeCombatTurn);
        this.socketClientService.off(SocketEvents.BattleCountdown);
        this.socketClientService.off(SocketEvents.InitializePlayerOrder);
        this.socketClientService.off(SocketEvents.GuestLeftGame);
        this.socketClientService.off(SocketEvents.DiceResults);
        this.socketClientService.off(SocketEvents.DamageResult);
        this.socketClientService.off(SocketEvents.CombatResult);
        this.socketClientService.off(SocketEvents.EvadeResult);
        this.socketClientService.off(SocketEvents.GameWinner);
        this.socketClientService.off(SocketEvents.PlayerCollectedItem);
        this.socketClientService.off(SocketEvents.ChooseItemToDrop);
        this.socketClientService.off(SocketEvents.UpdatedInventory);
    }

    private setupInitialGameState(): void {
        if(this.inGameService.lobby) {
            const game = this.inGameService.lobby.game;
            this.inGameService.transformRandomObjects(game);
        }
        this.resetBattlesWon();
        this.inGameService.resetPlayerStats();
        this.inGameService.calculateRemainingMovement();
        this.inGameService.setIceEffect();
        this.inGameService.getStartPointTile();
        this.matIconReg.setDefaultFontSetClass('material-symbols-outlined');
    }
    
    private registerSocketEvents(): void {
        this.registerTurnAndCountdownEvents();
        this.registerBattleEvents();
        this.registerDamageEvents();
        this.registerCombatResultEvents();
        this.registerEvadeEvents();
        this.registerVictoryEvents();
    }

    private registerTurnAndCountdownEvents() : void {
        this.socketClientService.on(SocketEvents.UpdateCountdown, (time: number) => { // 0
            this.timeLeft = time;
        });

        this.socketClientService.on(SocketEvents.ChangeTurn, (player: FormPlayer) => { // 1
            this.gameLogService.addStartTurnEntry(player.name);
            this.inGameService.currentActivePlayer = player;
            this.openSnackBarPlayerTurn(player.name);
            this.inGameService.calculateRemainingMovement();
            this.inGameService.isInAction = false;
            this.inGameService.remainingActions = 1;
            this.firstTurn = false;
        });

        this.socketClientService.on(SocketEvents.InitializePlayerOrder, (lobby: Lobby) => { // 2
            this.inGameService.lobby = lobby;
            if (this.inGameService.selfPlayer) {
                this.inGameService.selfPlayer.baseStats = { ...this.inGameService.selfPlayer.stats };
            }
            this.inGameService.initializeTurnOrder();
            for (const player of this.inGameService.playerOrder) {
                player.stats.battlesWon = 0;
            }
            this.gameLogService.addStartGameEntry();
            this.gameLogService.addStartTurnEntry(this.inGameService.playerOrder[0].name);
            this.openSnackBarPlayerTurn(this.inGameService.currentActivePlayer.name);
           
        });

        this.socketClientService.on(SocketEvents.InitializeTeams, (teams: { blueTeam: FormPlayer[]; redTeam: FormPlayer[] }) => { // 3
            this.inGameService.blueTeam = teams.blueTeam;
            this.inGameService.redTeam = teams.redTeam;
        });
    } 

    private registerBattleEvents() : void {
        this.socketClientService.on(SocketEvents.StartBattle, (players: FormPlayer[]) => { // 4
            this.inGameService.inCombatPlayers = players;
            this.inGameService.activeCombatPlayer = players[0];
            this.inGameService.lobby?.players.forEach((player) => {
                if (players.some((combatPlayer) => combatPlayer.name === player.name) && player.stats.battleCount) {
                    player.stats.battleCount++;
                }});
                this.gameLogService.addStartCombatEntry(players.map((player) => player.name));
            });

        this.socketClientService.on(SocketEvents.ChangeCombatTurn, () => { // 5
            if (this.inGameService.activeCombatPlayer.name === this.inGameService.inCombatPlayers[0].name) {
                this.inGameService.activeCombatPlayer = this.inGameService.inCombatPlayers[1];
            } else if (this.inGameService.activeCombatPlayer.name === this.inGameService.inCombatPlayers[1].name) {
                this.inGameService.activeCombatPlayer = this.inGameService.inCombatPlayers[0];
            }
            if (this.inGameService.selfPlayer?.name === this.inGameService.inCombatPlayers[0].name) {
                if (this.inGameService.selfPlayer.inventory?.find((item) => item.id === 6)) {
                    this.inGameService.evadeAttemptsRemaining++;
                }
                this.socketClientService.send(SocketEvents.CurrentEvadeNumber,
                    {lobbyCode: this.inGameService.lobby?.code, evadeNb: this.inGameService.evadeAttemptsRemaining});
            }
        });

        this.socketClientService.on(SocketEvents.BattleCountdown, (timeLeft: number) => { // 6
            this.battleTimeLeft = timeLeft;
            if (this.battleTimeLeft === 0 && this.inGameService.selfPlayer?.name === this.inGameService.activeCombatPlayer.name) {
                this.attack();
            } 
        });

        this.socketClientService.on(SocketEvents.CombatBetweenAi, (inCombatPlayers: FormPlayer[]) => { // 7
            this.inGameService.inCombatPlayers = inCombatPlayers;
        });
        this.socketClientService.on(SocketEvents.CombatBetweenAiDone, (infos?: {survivingPlayer: FormPlayer} ) => { // 8
            if (infos){
                this.gameLogService.addEndCombatEntry(infos.survivingPlayer.name);
            }
            this.inGameService.inCombatPlayers = [];
        });
    }

    private registerDamageEvents() : void {

        this.socketClientService.on(SocketEvents.DiceResults,
            (results: { damageRoll: number; defenseRoll: number; attacker: FormPlayer; defender: FormPlayer }) => { // 9
            this.attackerDiceRoll = results.damageRoll;
            this.defenderDiceRoll = results.defenseRoll;
            this.gameLogService.addAttakerDiceRollEntry(results.attacker.name, this.attackerDiceRoll);
            this.gameLogService.addDefenderDiceRollEntry(results.defender.name, this.defenderDiceRoll);
             
        });


        this.socketClientService.on(SocketEvents.DamageResult, (result: { damage: number; defender: FormPlayer; attacker: FormPlayer}) => { // 10
            if (result.damage > 0 ) {
                this.gameLogService.addCombatResultEntry(result.attacker.name, result.defender.name, result.damage);
            }
            if (result.damage > 0 && result.defender.name === this.inGameService.selfPlayer?.name) {
                this.changePlayerAnimation('hurt.gif');
                this.inGameService.selfPlayer.stats.health -= result.damage;
                if (this.inGameService.selfPlayer.stats.health <= 0) {
                    const winnerPlayer = this.inGameService.inCombatPlayers.find((player) => player.name !== this.inGameService.selfPlayer?.name);
                    const loserPlayer = this.inGameService.selfPlayer?.name;
                    this.socketClientService.send(SocketEvents.EndCombat,
                        { lobbyCode: this.inGameService.lobby?.code, winner: winnerPlayer, loser: loserPlayer });
                }
            } else if (result.damage > 0 && result.defender.name !== this.inGameService.selfPlayer?.name) {
                const otherPlayer = this.inGameService.inCombatPlayers.find((player) => player.name !== this.inGameService.selfPlayer?.name);
                if (otherPlayer) {
                    otherPlayer.stats.health -= result.damage;
                }
            }
        });
    }

    private registerCombatResultEvents() : void {
        /* eslint-disable max-lines */
        this.socketClientService.on(SocketEvents.CombatResult, (winnerName: string) => { // 11
            this.gameLogService.addEndCombatEntry(winnerName);
            if (winnerName === '') {
                this.snackBar.open('Évasion réussie', 'Fermer');
                setTimeout(() => { this.snackBar.dismiss(); }, TIMEOUT_TIME);
            } else {
                if (this.inGameService.selfPlayer?.name === winnerName) {
                    this.snackBar.open('Vous avez remporté le combat', 'Fermer');
                    this.socketClientService.send(SocketEvents.UpdatePlayerWinStats,
                         { lobbyCode: this.inGameService.lobby?.code, player: this.inGameService.selfPlayer?.name });
                    if (this.inGameService.selfPlayer?.stats.battlesWon !== undefined) {
                        this.inGameService.selfPlayer.stats.battlesWon++;
                        
                        if (this.inGameService.selfPlayer.stats.battlesWon >= MAX_BATTLES_WON &&
                            this.inGameService.lobby?.game.mode !== GameMode.Ctf) {
                                this.socketClientService.send(SocketEvents.GameOverWin, { lobbyCode: this.inGameService.lobby?.code, winnerName });
                        }
                    }
                    setTimeout(() => { this.snackBar.dismiss(); }, TIMEOUT_TIME);
                } else if (this.inGameService.inCombatPlayers.some((player) => player.name === this.inGameService.selfPlayer?.name)) {
                    if (this.inGameService.currentActivePlayer.name === this.inGameService.selfPlayer?.name) {
                        this.endTurn();
                    }
                    this.changePlayerAnimation('idle.gif');
                    if (this.inGameService.selfPlayer && this.inGameService.lobby){
                        const droppedTiles = this.dropInventoryOnMap(this.inGameService.selfPlayer, this.inGameService.lobby.game.map);
                        this.socketClientService.send(SocketEvents.UpdatedInventory, {
                            updatedTiles: droppedTiles,
                            player: this.inGameService.selfPlayer,
                            lobbyCode: this.inGameService.lobby?.code,
                        });
                    }
                    this.movePlayerBackToStart();
                    

                    this.socketClientService.send(SocketEvents.UpdatePlayerLostStats,
                        { lobbyCode: this.inGameService.lobby?.code, player: this.inGameService.selfPlayer?.name });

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
    }

    private registerEvadeEvents() : void {

        this.socketClientService.on(SocketEvents.EvadeResult, (result: boolean) => {
            if (result && this.inGameService.selfPlayer?.name === this.inGameService.activeCombatPlayer.name) {
                this.socketClientService.send(SocketEvents.UpdatePlayerEvadeStats,
                    { lobbyCode: this.inGameService.lobby?.code, player: this.inGameService.selfPlayer?.name });                
                this.gameLogService.addEvadeSuccesEntry(this.inGameService.selfPlayer?.name);
                this.socketClientService.send(SocketEvents.EndCombat, { lobbyCode: this.inGameService.lobby?.code });
            } else if (this.inGameService.selfPlayer?.name === this.inGameService.activeCombatPlayer.name) {
                this.gameLogService.addEvadeAttemptEntry(this.inGameService.selfPlayer?.name);
            }
        });
    }


    private registerVictoryEvents() : void {
        this.socketClientService.on(SocketEvents.GameWinner, (info: { lobbyCode: string; winnerName: string; winningTeam?: string }) => { // 11
            this.gameDone = true;
            this.gameLogService.addEndGameEntry(info.winnerName, this.inGameService.playerOrder.map((player) => player.name));
            if (info.winningTeam){
                // CTF winner
                this.snackBar.open(`Le gagnant est l'équipe ${info.winningTeam === 'blueTeam' ? 'bleue' : 'rouge'}`, 'Fermer');
            }
            else{
                this.snackBar.open(`Le gagnant est: ${info.winnerName}`, 'Fermer');
                this.gameLogService.addEndGameEntry(info.winnerName, this.inGameService.playerOrder.map((player) => player.name));
            }
            setTimeout(() => {
                this.router.navigate(['/statistics'], { queryParams: { lobbyCode: info.lobbyCode } });
            }, COUNTDOWN);
        });

        this.socketClientService.on(SocketEvents.PlayerCollectedItem,
            (data: { playerName: string; updatedInventory: GameItem[]; updatedTile: Tile; newItem: GameItem }) => { // 12
            const { playerName, updatedInventory, updatedTile, newItem } = data;
  
            if (playerName === this.inGameService.selfPlayer?.name) {
                this.inGameService.selfPlayer.inventory = updatedInventory?.filter((item) => !!item) ?? [];                
                
                this.applyAllItemEffects(this.inGameService.selfPlayer, this.inGameService.inCombatPlayers[1]);
                this.socketClientService.send(SocketEvents.UpdatePlayerItemsPicked,
                    { lobbyCode: this.inGameService.lobby?.code, player: this.inGameService.selfPlayer?.name });
                if (newItem.type === GameItemTypes.Flag) {
                    this.socketClientService.send(SocketEvents.UpdateglobalFlagStats,
                        { lobbyCode: this.inGameService.lobby?.code, player: this.inGameService.selfPlayer?.name });
                }
            }


            this.gameLogService.addItemPickedEntry(playerName, newItem.name);

            const tileToUpdate = this.inGameService.lobby?.game.map.find((t) => t.id === updatedTile.id);
            if (tileToUpdate) {
                tileToUpdate.object = updatedTile.object;
                tileToUpdate.hasObject = updatedTile.hasObject;
            }
            if (newItem.id === 9){
                this.inGameService.flagHolder = playerName;
            }
        });
        
        this.socketClientService.on(SocketEvents.ChooseItemToDrop, (data: { newItem: GameItem; inventory: GameItem[]; tile: Tile}) => { // 13
            const { newItem, inventory, tile } = data;            
            this.dialog.open(ChooseItemDialogComponent, {
                data: { newItem, inventory, tile },
            }).afterClosed().subscribe((droppedItemId: number | undefined) => {
                if (droppedItemId !== undefined) {
                    this.socketClientService.send(SocketEvents.DropItem, {
                        playerName: this.inGameService.selfPlayer?.name,
                        droppedItemId, 
                        newItem,       
                        tile,         
                        lobbyCode: this.inGameService.lobby?.code,
                    });
                }
            });
        });     
        
        this.socketClientService.on(SocketEvents.UpdatedInventory, (data:{ updatedTiles:Tile[]; player:FormPlayer }) => {
            if (this.inGameService.lobby) {
                data.updatedTiles.forEach((tile: Tile) => {
                    if(this.inGameService.lobby) {
                        const localTile = this.inGameService.lobby.game.map.find((t) => t.id === tile.id);
                        if (localTile) {
                            localTile.hasObject = tile.hasObject;
                            localTile.object = tile.object;
                        }
                    }
                });
                
                if (this.inGameService.selfPlayer?.name === data.player.name) {
                    if (this.inGameService.selfPlayer) {
                        this.inGameService.selfPlayer.inventory = [];
                    }
                    if (this.inGameService.selfPlayer) {
                        this.resetPlayerEffects(this.inGameService.selfPlayer);
                    }
                }
                if (data.player.inventory?.some((item) => item.id === 9)){
                    this.inGameService.flagHolder = '';
                }
            }
        });
        
        this.handleGuestLeftGame();
        
    }

    private resetPlayerEffects(player: FormPlayer): void {
        const base = player.baseStats;
        if (!base) return;
        player.stats.attack = base.attack;
        player.stats.defense = base.defense;
        player.stats.speed = base.speed;
        player.stats.health = base.health;
        player.hasCrystal = false;
        player.hasSword = false;
        this.inGameService.evadeAttemptsRemaining = 2;
    }


    private applyAllItemEffects(player: FormPlayer,opponent: FormPlayer) {
        this.resetPlayerEffects(player);
        for (const item of player.inventory ?? []) {
            this.applyItemEffect(item, player,opponent);
        }
    }

    private dropInventoryOnMap(player: FormPlayer, map: Tile[]): Tile[] {
        if (!player.inventory || player.inventory.length === 0) return [];
    
        const defeatedTile = map.find((tile) => tile.player?.name === player.name);
        if (!defeatedTile) return [];
    
        const tilesToDropItems = this.findClosestFreeTiles(defeatedTile, map, player.inventory.length);
        const modifiedTiles: Tile[] = [];
    
        player.inventory.forEach((item, index) => {
            const targetTile = tilesToDropItems[index];
            if (targetTile) {
                targetTile.hasObject = true;
                targetTile.object = item;
                modifiedTiles.push(targetTile);
            }
        });
    
        return modifiedTiles;
    }
    

    private findClosestFreeTiles(startTile: Tile, map: Tile[], count: number): Tile[] {
        const queue: Tile[] = [startTile];
        const visited = new Set<string>();
        const freeTiles: Tile[] = [];

        while (queue.length && freeTiles.length < count) {
            const current = queue.shift();
            if (!current || visited.has(current.id)) continue;
            visited.add(current.id);
    
            if (!current.player && !current.hasObject && current.type !== TileTypes.Wall &&
                current.type !== TileTypes.DoorClosed && current.type !== TileTypes.DoorOpen) {
                freeTiles.push(current);
            }
    
            const neighbors = this.inGameService.getAdjacentTiles(current, map);
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor.id)) {
                    queue.push(neighbor);
                }
            }
        }
    
        return freeTiles;
    }

    private applyItemEffect(item: GameItem, player: FormPlayer, opponent: FormPlayer): void {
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
                player.hasSword=true;
                break;
            case 5: // Crystal
                player.hasCrystal = true;
                break;
            default:
                break; 
            }
    }  
    

    private movePlayerBackToStart(){
        const currentTile = this.inGameService.lobby?.game.map.find((tile) => tile.player?.name === this.inGameService.selfPlayer?.name);
        if (this.inGameService.startPointTile?.id === currentTile?.id){
            return;
        }
        if (!this.inGameService.startPointTile?.player) {
            this.socketClientService.send(SocketEvents.TeleportPlayer,
                { path: [currentTile, this.inGameService.startPointTile], lobbyCode: this.inGameService.lobby?.code });
        } else if (this.inGameService.startPointTile && this.inGameService.lobby?.game.map) {
            const adjacentToStart = this.inGameService.getAdjacentTiles(this.inGameService.startPointTile, this.inGameService.lobby?.game.map);
            for (const tile of adjacentToStart){
                if (!tile.player && tile.type !== TileTypes.Wall && tile.type !== TileTypes.DoorClosed){
                    this.socketClientService.send(SocketEvents.TeleportPlayer,
                        { path: [currentTile, tile], lobbyCode: this.inGameService.lobby?.code });
                    return;
                }
            }
        }
      
    }
    

    private handleGuestLeftGame() {
        this.socketClientService.on(SocketEvents.GuestLeftGame, ({ player }: { player: FormPlayer }) => {
            if ( this.inGameService.lobby?.host === player.name) {
                if ( this.inGameService.isDebugMode) {
                    this.inGameService.isDebugMode = false;
                }
            }
            this.gameLogService.addPlayerQuittedEntry(player.name);
            if(this.inGameService.inCombatPlayers.some((p) => (p.name === this.inGameService.selfPlayer?.name && p.name !== player.name))) {
                this.socketClientService.send(SocketEvents.EndCombat,
                    { lobbyCode: this.inGameService.lobby?.code, winner: this.inGameService.selfPlayer });
            }

            if ( this.inGameService.numberOfPlayers === 1) {
                this.dialog.open(PopupDialogComponent, { data: 'Vous êtes le dernier joueur dans la partie' });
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
        this.socketClientService.send(SocketEvents.ChangePlayerAnimation, 
            { lobbyCode: this.inGameService.lobby?.code, tile: selfTile, animation: animationPath });
        setTimeout(() => {
            this.socketClientService.send(SocketEvents.ChangePlayerAnimation,
                { lobbyCode: this.inGameService.lobby?.code, tile: selfTile, animation: 'idle.gif' });
        }, 500);
    }

    private cleanup() {
        if (this.inGameService.selfPlayer && this.inGameService.lobby?.code) {
            this.lobbyService.kickPlayer(this.inGameService.lobby.code, this.inGameService.selfPlayer).subscribe({
                next: () => {
                    this.socketClientService.send(SocketEvents.GuestLeaveLobby,
                        { player: this.inGameService.selfPlayer, lobbyCode: this.inGameService.lobby?.code });
                    this.inGameService.clearData();
                },
            });
        }
        if (this.inGameService.selfPlayer && this.inGameService.lobby){
            const droppedTiles = this.dropInventoryOnMap(this.inGameService.selfPlayer, this.inGameService.lobby.game.map);
            if (this.inGameService.startPointTile){
                this.inGameService.startPointTile.object = undefined;
                this.inGameService.startPointTile.hasObject = false;
                droppedTiles.push(this.inGameService.startPointTile);
            }
            this.socketClientService.send(SocketEvents.UpdatedInventory, {
                    updatedTiles: droppedTiles,
                    player: this.inGameService.selfPlayer,
                    lobbyCode: this.inGameService.lobby?.code,
                }
            );
        }
        
        this.router.navigate(['/home']);
    }
}