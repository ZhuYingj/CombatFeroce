import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormPlayer } from '@app/interfaces/form-player';
import { GameDataFormService } from '@app/services/game-data-form.service';

const DEFAULT_VALUE = 4;
const ADDED_STAT_VALUE = 2;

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
    name : string = '';
    bonusValue = '';
    dice6Value = '';
    dice4Value = '';
    selectedAvatar: number | null = null;

    nameForm = new FormGroup({
        name: new FormControl('', Validators.required),
        bonusValue: new FormControl('', Validators.required),
        dice6Value: new FormControl('', Validators.required),
        dice4Value: new FormControl('', Validators.required),
        selectedAvatar: new FormControl<null | number>(null, Validators.required),
    });

    constructor(private gameDataFormService: GameDataFormService) {
        this.nameForm.statusChanges.subscribe((status) => {
            this.name = this.nameForm.get('name')?.value || '';
            this.bonusValue = this.nameForm.get('bonusValue')?.value || '';
            this.dice6Value = this.nameForm.get('dice6Value')?.value || '';
            this.dice4Value = this.nameForm.get('dice4Value')?.value || '';
            this.selectedAvatar = this.nameForm.get('selectedAvatar')?.value || null;
            setTimeout(() => {
                if (this.nameForm.valid) {
                    this.updateGameDataForm();
                }
            });
        });
    }

    selectAvatar(index: number) {
        this.selectedAvatar = index;
        this.nameForm.get('selectedAvatar')?.setValue(index);
    }

    attributeChange() {
        if (this.nameForm.get('bonusValue')?.value === 'vie') {
            this.vie += ADDED_STAT_VALUE;
            this.rapidite = DEFAULT_VALUE;
        } else if (this.nameForm.get('bonusValue')?.value === 'rapidite') {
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
        if (this.nameForm.get(source)?.value === 'attaque') {
            this.nameForm.controls[target].setValue('defense');
        } else if (this.nameForm.get(source)?.value === 'defense') {
            this.nameForm.controls[target].setValue('attaque');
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
            imageAvatarUrl: this.avatars[this.selectedAvatar ?? 0],
        };
        this.gameDataFormService.formInfo = formInfo;
    }

}