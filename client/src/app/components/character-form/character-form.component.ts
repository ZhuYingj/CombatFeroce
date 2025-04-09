import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { TIMEOUT_TIME } from '@common/constants/constants';
import { ADDED_STAT_VALUE, AVATARS, DEFAULT_VALUE, NB_AVATAR } from '@common/constants/form-player-constants';
import { BonusValue, DiceValue } from '@common/enums/form-player-enum';
import { SocketEvents } from '@common/enums/socket-event';
import { FormPlayer, Stats } from '@common/interfaces/form-player';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-character-form',
    imports: [FormsModule, CommonModule, ReactiveFormsModule, MatTooltipModule, MatFormFieldModule, MatInputModule, MatButtonToggleModule],
    templateUrl: './character-form.component.html',
    styleUrl: './character-form.component.scss',
})
export class CharacterFormComponent implements OnInit, OnDestroy {
    avatars = AVATARS;
    health = DEFAULT_VALUE + ADDED_STAT_VALUE;
    speed = DEFAULT_VALUE;
    attack = DEFAULT_VALUE;
    defense = DEFAULT_VALUE;
    selectedAvatar: number | null = null;
    dice6Value: DiceValue = DiceValue.Attack;
    dice4Value: DiceValue = DiceValue.Defense;
    nameForm = new FormGroup({
        name: new FormControl('', [Validators.required, Validators.pattern(/^(?!JV)[^\s]+$/)]),
        bonusValue: new FormControl('health', Validators.required),
        selectedAvatar: new FormControl<null | number>(null, Validators.required),
    });

    private name: string = '';
    private bonusValue: string | null | undefined = '';
    private hasSelectedDefaultAvatar = false;
    private inGameService = inject(InGameService);
    private socketService = inject(SocketClientService);
    private gameDataFormService = inject(GameDataFormService);
    private snackBar = inject(MatSnackBar);
    private nameStatusSubscription: Subscription;
    private formStatusSubscription: Subscription;

    get usedAvatars() {
        return this.inGameService.usedAvatars;
    }

    ngOnInit() {
        this.initFormListeners();
        this.handleAvatarSocketEvents();
        if (!this.inGameService.isJoinLobbyPage) {
            this.selectAvatar(0);
        }
    }   

    private initFormListeners(): void {
        this.nameStatusSubscription = this.nameForm.controls['name'].statusChanges.subscribe(() => {
            this.name = this.nameForm.get('name')?.value || '';
        });
        this.nameForm.get('name')?.markAsTouched();
        this.formStatusSubscription = this.nameForm.statusChanges.subscribe(() => {
            this.bonusValue = this.nameForm.get('bonusValue')?.value || '';
            this.selectedAvatar = this.nameForm.get('selectedAvatar')?.value ?? null;
            setTimeout(() => {
                if (this.nameForm.valid) {
                    this.updateGameDataForm();
                } else {
                    this.gameDataFormService.formInfo = null;
                }
            });
        });
    }

    private handleAvatarSocketEvents(): void {
        if (!this.inGameService.isJoinLobbyPage) return;

        this.socketService.on(SocketEvents.AvatarListUpdated, (usedAvatars: number[]) => {
            const oldUsedAvatars = this.inGameService.usedAvatars;
            this.inGameService.usedAvatars = [...usedAvatars];
    
            const avatarFreed = oldUsedAvatars.length === NB_AVATAR && usedAvatars.length <= NB_AVATAR - 1;
            if (avatarFreed) {
                this.snackBar.open("Un avatar vient de se libérer !", 'Fermer', { duration: TIMEOUT_TIME });
            }
    
            if (this.selectedAvatar !== null && this.selectedAvatar !== undefined) {
                this.inGameService.usedAvatars = this.inGameService.usedAvatars.filter((avatar) => avatar !== this.selectedAvatar);
            }
    
            if (this.selectedAvatar === null && !this.hasSelectedDefaultAvatar) {
                this.selectDefaultAvatar();
                this.hasSelectedDefaultAvatar = true;
            }
        });
    
        this.socketService.on(SocketEvents.VirtualPlayerAdded, (usedAvatars: number[]) => {
            this.inGameService.usedAvatars = usedAvatars;
    
            if (this.selectedAvatar !== null) {
                this.inGameService.usedAvatars = this.inGameService.usedAvatars.filter((avatar) => avatar !== this.selectedAvatar);
            }
        });
    }

    selectAvatar(index: number) {
        if (index !== this.selectedAvatar) {
            const oldIndex = this.selectedAvatar;
            this.selectedAvatar = index;
            this.inGameService.selectedAvatarIndex = index;
            this.nameForm.controls['selectedAvatar'].setValue(index);
            setTimeout(() => document.getElementById('background')?.focus(), 0);
            if (this.inGameService.isJoinLobbyPage)
                this.socketService.send(SocketEvents.SelectAvatar, { index, lobbyCode: this.inGameService.lobby?.code, oldIndex });
        }
    }

    attributeChange() {
        if (this.bonusValue === BonusValue.Hp) {
            this.health = DEFAULT_VALUE + ADDED_STAT_VALUE;
            this.speed = DEFAULT_VALUE;
        } else if (this.bonusValue === BonusValue.Speed) {
            this.speed = DEFAULT_VALUE + ADDED_STAT_VALUE;
            this.health = DEFAULT_VALUE;
        }
    }

    ngOnDestroy() {
        if (this.nameStatusSubscription) this.nameStatusSubscription.unsubscribe();
        if (this.formStatusSubscription) this.formStatusSubscription.unsubscribe();
        if (this.socketService.isSocketAlive()) {
            this.socketService.off(SocketEvents.UpdatePlayerList);
            this.socketService.off(SocketEvents.VirtualPlayerAdded);
        }
    }

    syncDiceValues() {
        let tempValue;
        tempValue = this.dice4Value;
        this.dice4Value = this.dice6Value;
        this.dice6Value = tempValue;
        if(this.gameDataFormService.formInfo) 
            this.gameDataFormService.formInfo = {...this.gameDataFormService.formInfo, dice4Value: this.dice4Value, dice6Value: this.dice6Value};
    }

    private selectDefaultAvatar() {
        let defaultAvatar = 0;
        while (this.usedAvatars.includes(defaultAvatar) && defaultAvatar < this.avatars.length) {
            defaultAvatar++;
        }
    
        if (defaultAvatar < this.avatars.length) {
            this.selectAvatar(defaultAvatar);
        } else {
            this.snackBar.open("Il n'y a pas d'avatars disponible en ce moment", 'Fermer', { duration: TIMEOUT_TIME});
        }
    }

    private updateGameDataForm() {
        const statsInfo: Stats = {
            health: this.health,
            maxHealth: this.health,
            speed: this.speed,
            attack: this.attack,
            defense: this.defense,
        };
        const formInfo: FormPlayer = {
            stats: statsInfo,
            name: this.name,
            dice6Value: this.dice6Value,
            dice4Value: this.dice4Value,
            imageAvatarUrl: AVATARS[this.selectedAvatar || 0],
        };
        this.gameDataFormService.formInfo = formInfo;
    }
}