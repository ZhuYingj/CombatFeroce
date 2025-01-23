import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-character-form',
  imports: [FormsModule, MatRadioButton, MatRadioGroup, CommonModule, ReactiveFormsModule, MatTooltipModule],
  templateUrl: './character-form.component.html',
  styleUrl: './character-form.component.scss'
})
export class CharacterFormComponent {
  @Output() formValidityChanged = new EventEmitter<boolean>();

  constructor() {
    this.nameForm.statusChanges.subscribe(change => {
      this.formValidityChanged.emit(this.nameForm.valid);
    });
  }

  vie = 4;
  rapidite = 4;
  attaque = 4;
  defense = 4;
  bonusValue: string = '';
  de6Value: string = '';
  de4Value: string = '';

  nameForm = new FormGroup ({
    name: new FormControl('', Validators.required),
    bonusValue: new FormControl('', Validators.required),
    de6Value: new FormControl('',Validators.required),
    de4Value: new FormControl('',Validators.required)
  })
  
  attributeChange () {
    if(this.bonusValue === 'vie') {
      this.vie += 2;
      this.rapidite = 4;
    } else if(this.bonusValue === 'rapidite') {
      this.rapidite += 2;
      this.vie = 4;
    }
  }

  syncDeValuesDe6() {
    if (this.de6Value === 'attaque') {
      this.de4Value = 'defense';
    } else if (this.de6Value === 'defense') {
        this.de4Value = 'attaque';
    }

  }

  syncDeValuesDe4() {
    if (this.de4Value === 'attaque') {
      this.de6Value = 'defense';
    } else if (this.de4Value === 'defense') {
      this.de6Value = 'attaque';  
    }
  }
}
