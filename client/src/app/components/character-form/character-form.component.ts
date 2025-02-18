import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ADDED_STAT_VALUE, BonusValue, DEFAULT_VALUE, DiceValue, FormPlayer } from '@app/interfaces/form-player';
import { GameDataFormService } from '@app/services/game-data-form.service';

@Component({
    selector: 'app-character-form',
    imports: [FormsModule, MatRadioButton, MatRadioGroup, CommonModule, ReactiveFormsModule, MatTooltipModule, MatFormFieldModule, MatInputModule],
    templateUrl: './character-form.component.html',
    styleUrl: './character-form.component.scss',
})
export class CharacterFormComponent {
    avatars = [
        'assets/avatar1.jpg',
        'assets/avatar2.jpg',
        'assets/avatar3.png',
        'assets/avatar4.png',
        'assets/avatar5.png',
        'assets/avatar6.png',
        'assets/avatar7.png',
        'assets/avatar8.png',
        'assets/avatar9.png',
        'assets/avatar10.jpg',
        'assets/avatar11.png',
        'assets/avatar12.png',
    ];

    vie = DEFAULT_VALUE;
    rapidite = DEFAULT_VALUE;
    attaque = DEFAULT_VALUE;
    defense = DEFAULT_VALUE;
    name: string = '';
    bonusValue = '';
    dice6Value = '';
    dice4Value = '';
    selectedAvatar: number | null;

    nameForm = new FormGroup({
        name: new FormControl('', [Validators.required, Validators.pattern(/^[^\s]+$/)]),
        bonusValue: new FormControl('', Validators.required),
        dice6Value: new FormControl('', Validators.required),
        dice4Value: new FormControl('', Validators.required),
        selectedAvatar: new FormControl<null | number>(null, Validators.required),
    });

    constructor(private gameDataFormService: GameDataFormService) {
        this.nameForm.controls['name'].statusChanges.subscribe(() => {
            this.name = this.nameForm.get('name')?.value || '';
        });

        this.nameForm.statusChanges.subscribe(() => {
            this.bonusValue = this.nameForm.get('bonusValue')?.value || '';
            this.dice6Value = this.nameForm.get('dice6Value')?.value || '';
            this.dice4Value = this.nameForm.get('dice4Value')?.value || '';
            this.selectedAvatar = this.nameForm.get('selectedAvatar')?.value ?? null;
            setTimeout(() => {
                if (this.nameForm.valid) {
                    this.updateGameDataForm();
                } else {
                    gameDataFormService.formInfo = null;
                }
            });
        });
    }

    selectAvatar(index: number) {
        this.selectedAvatar = index;
        this.nameForm.controls['selectedAvatar'].setValue(index);
    }

    attributeChange() {
        const bonusValue = this.nameForm.get('bonusValue')?.value;
        if (bonusValue === BonusValue.HP) {
            this.vie += ADDED_STAT_VALUE;
            this.rapidite = DEFAULT_VALUE;
        } else if (bonusValue === BonusValue.SPEED) {
            this.rapidite += ADDED_STAT_VALUE;
            this.vie = DEFAULT_VALUE;
        }
    }

    syncDeValuesdice6() {
        this.syncDiceValues('dice6Value', 'dice4Value');
    }

    syncDeValuesdice4() {
        this.syncDiceValues('dice4Value', 'dice6Value');
    }

    private syncDiceValues(source: 'dice6Value' | 'dice4Value', target: 'dice6Value' | 'dice4Value') {
        if (this.nameForm.get(source)?.value === DiceValue.ATTACK) {
            this.nameForm.controls[target].setValue(DiceValue.DEFENSE);
        } else if (this.nameForm.get(source)?.value === DiceValue.DEFENSE) {
            this.nameForm.controls[target].setValue(DiceValue.ATTACK);
        }
    }

    private updateGameDataForm() {
        const formInfo: FormPlayer = {
            stats: {
                vie: this.vie,
                rapidite: this.rapidite,
                attaque: this.attaque,
                defense: this.defense,
            },
            name: this.name,
            dice6Value: this.dice6Value,
            dice4Value: this.dice4Value,
            imageAvatarUrl: this.avatars[this.selectedAvatar || 0],
        };
        this.gameDataFormService.formInfo = formInfo;
    }
}
