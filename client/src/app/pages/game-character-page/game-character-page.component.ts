import { Component } from '@angular/core';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { AppMaterialModule } from '@app/modules/material.module';

@Component({
  selector: 'app-game-character-page',
  imports: [CharacterFormComponent, AppMaterialModule],
  templateUrl: './game-character-page.component.html',
  styleUrl: './game-character-page.component.scss'
})
export class GameCharacterPageComponent {
  goPreviousPage() : void {
    window.history.back();
  }
}
