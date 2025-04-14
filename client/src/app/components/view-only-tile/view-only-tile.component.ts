import { NgClass } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TileInfoDialogComponent } from '@app/components/tile-info-dialog/tile-info-dialog.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { DEFAULT_MAX_HEALTH, FADE_OUT_DAMAGE } from '@common/constants/constants';
import { SocketEvents } from '@common/enums/socket-event';
import { FormPlayer } from '@common/interfaces/form-player';
import { Tile } from '@common/interfaces/tile';


@Component({
    selector: 'app-view-only-tile',
    standalone: true,
    imports: [NgClass],
    templateUrl: './view-only-tile.component.html',
    styleUrl: './view-only-tile.component.scss',
})
export class ViewOnlyTileComponent implements OnInit, OnDestroy{
    @Output() rightClick = new EventEmitter<Tile>();
    @Input() tile: Tile;
    damageDealt: number | null;
    inGameService = inject(InGameService);
    socketClientService = inject(SocketClientService);
    private dialog = inject(MatDialog);

    ngOnInit() {
        this.socketClientService.on(SocketEvents.DamageResult, (result: { damage: number; defender: FormPlayer }) => {
           if (result.damage >= 0 && this.tile?.player?.name === result.defender.name) {
                this.damageDealt = result.damage;
                setTimeout(() => {
                    this.damageDealt = null;
                }, FADE_OUT_DAMAGE);
           }
        });
    }

    get isInBattle(): boolean {
        const selfInCombat = this.inGameService.inCombatPlayers.some(
            (player) => player.name === this.inGameService.selfPlayer?.name
        );
        if (!selfInCombat) return false;
        return this.inGameService.inCombatPlayers.some(
            (player) => player.name === this.tile?.player?.name
        );
    }

    get healthValue(): number {
        if (this.tile?.player?.name === this.inGameService.selfPlayer?.name) {
            return this.inGameService.selfPlayer?.stats?.health ?? 0;
        }
        const opponent = this.inGameService.inCombatPlayers.find(
            (player) => player.name === this.tile?.player?.name
        );
        return opponent?.stats?.health ?? 0;
    }
    
    get maxHealthValue(): number {
        if (this.tile?.player?.name === this.inGameService.selfPlayer?.name) {
            return this.inGameService.selfPlayer?.stats.maxHealth ?? DEFAULT_MAX_HEALTH;
        }
        const opponent = this.inGameService.inCombatPlayers.find(
            (player) => player.name === this.tile?.player?.name
        );
        return opponent?.stats.maxHealth ?? DEFAULT_MAX_HEALTH;
    }

    ngOnDestroy() {
        this.socketClientService.off(SocketEvents.DamageResult);
    }

    onRightClick(event: MouseEvent) {
        event.preventDefault();
        this.rightClick.emit(this.tile);
    }

    openInfoDialog() {
        this.dialog.open(TileInfoDialogComponent, {
            data: this.tile,
        });
    }
    isBlueTeam(player: FormPlayer){
        return this.inGameService.blueTeam.some(p => p.name === player.name);
    }
    isRedTeam(player: FormPlayer) {
        return this.inGameService.redTeam.some(p => p.name === player.name);
    }
}
