import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { ADDED_STAT_VALUE, AVATARS, DEFAULT_VALUE } from '@common/constants/form-player-constants';
import { BonusValue, DiceValue, TypeDiceValue } from '@common/enums/form-player-enum';
import { FormPlayer, Stats } from '@common/interfaces/form-player';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-character-form',
    imports: [FormsModule, MatRadioButton, MatRadioGroup, CommonModule, ReactiveFormsModule, MatTooltipModule, MatFormFieldModule, MatInputModule],
    templateUrl: './character-form.component.html',
    styleUrl: './character-form.component.scss',
})
export class CharacterFormComponent implements OnInit, OnDestroy {
    avatars = AVATARS;
    health = DEFAULT_VALUE;
    speed = DEFAULT_VALUE;
    attack = DEFAULT_VALUE;
    defense = DEFAULT_VALUE;
    selectedAvatar: number | null = null;
    nameForm = new FormGroup({
        name: new FormControl('', [Validators.required, Validators.pattern(/^(?!JV)[^\s]+$/)]),
        bonusValue: new FormControl('', Validators.required),
        dice6Value: new FormControl('', Validators.required),
        dice4Value: new FormControl('', Validators.required),
        selectedAvatar: new FormControl<null | number>(null, Validators.required),
    });

    private name: string = '';
    private dice6Value = '';
    private dice4Value = '';
    private bonusValue: string | null | undefined = '';

    private dialog = inject(MatDialog);
    private inGameService = inject(InGameService);
    private socketService = inject(SocketClientService);
    private gameDataFormService = inject(GameDataFormService);
    private nameStatusSubscription: Subscription;
    private formStatusSubscription: Subscription;

    get usedAvatars() {
        return this.inGameService.usedAvatars;
    }

    ngOnInit() {
        this.nameStatusSubscription = this.nameForm.controls['name'].statusChanges.subscribe(() => {
            this.name = this.nameForm.get('name')?.value || '';
        });

        this.formStatusSubscription = this.nameForm.statusChanges.subscribe(() => {
            this.bonusValue = this.nameForm.get('bonusValue')?.value || '';
            this.dice6Value = this.nameForm.get(TypeDiceValue.DiceSixValue)?.value || '';
            this.dice4Value = this.nameForm.get(TypeDiceValue.DiceFourValue)?.value || '';
            this.selectedAvatar = this.nameForm.get('selectedAvatar')?.value ?? null;
            setTimeout(() => {
                if (this.nameForm.valid) {
                    this.updateGameDataForm();
                } else {
                    this.gameDataFormService.formInfo = null;
                }
            });
        });

        if (this.inGameService.isJoinLobbyPage) {
            this.socketService.on('avatarListUpdated', (usedAvatars: number[]) => {
                this.inGameService.usedAvatars = [...usedAvatars];
                if (this.selectedAvatar !== null && this.selectedAvatar !== undefined)
                    this.inGameService.usedAvatars = this.inGameService.usedAvatars.filter((avatar) => avatar !== this.selectedAvatar);
            });
            this.socketService.on('virtualPlayerAdded', (usedAvatars: number[]) => {
                this.inGameService.usedAvatars = usedAvatars;
                if (this.selectedAvatar) {
                    if (usedAvatars[usedAvatars.length - 1] === this.selectedAvatar) {
                        this.selectedAvatar = null;
                        this.nameForm.controls['selectedAvatar'].setValue(null);
                        this.dialog.open(PopupDialogComponent, { data: 'Un joueur virtuel du lobby a pris votre avatar !' });
                    } else {
                        this.inGameService.usedAvatars = this.inGameService.usedAvatars.filter((avatar) => avatar !== this.selectedAvatar);
                    }
                }
            });
        }
    }

    selectAvatar(index: number) {
        if (index !== this.selectedAvatar) {
            const oldIndex = this.selectedAvatar;
            this.selectedAvatar = index;
            this.inGameService.selectedAvatarIndex = index;
            this.nameForm.controls['selectedAvatar'].setValue(index);
            setTimeout(() => document.getElementById('background')?.focus(), 0);
            if (this.inGameService.isJoinLobbyPage)
                this.socketService.send('selectAvatar', { index, lobbyCode: this.inGameService.lobby?.code, oldIndex });
        }
    }

    attributeChange() {
        if (this.bonusValue === BonusValue.Hp) {
            this.health += ADDED_STAT_VALUE;
            this.speed = DEFAULT_VALUE;
        } else if (this.bonusValue === BonusValue.Speed) {
            this.speed += ADDED_STAT_VALUE;
            this.health = DEFAULT_VALUE;
        }
    }

    syncValuesDice6() {
        this.syncDiceValues(TypeDiceValue.DiceSixValue, TypeDiceValue.DiceFourValue);
    }

    syncValuesDice4() {
        this.syncDiceValues(TypeDiceValue.DiceFourValue, TypeDiceValue.DiceSixValue);
    }

    ngOnDestroy() {
        if (this.nameStatusSubscription) this.nameStatusSubscription.unsubscribe();
        if (this.formStatusSubscription) this.formStatusSubscription.unsubscribe();
        if (this.socketService.isSocketAlive()) {
            this.socketService.off('updatePlayerList');
            this.socketService.off('virtualPlayerAdded');
        }
    }

    private syncDiceValues(
        source: TypeDiceValue.DiceFourValue | TypeDiceValue.DiceSixValue,
        target: TypeDiceValue.DiceSixValue | TypeDiceValue.DiceFourValue,
    ) {
        if (this.nameForm.get(source)?.value === DiceValue.Attack) {
            this.nameForm.controls[target].setValue(DiceValue.Defense);
        } else if (this.nameForm.get(source)?.value === DiceValue.Defense) {
            this.nameForm.controls[target].setValue(DiceValue.Attack);
        }
    }

    private updateGameDataForm() {
        const statsInfo: Stats = {
            health: this.health,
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
