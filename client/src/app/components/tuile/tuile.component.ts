import { Component, Input } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';


@Component({
  selector: 'app-tuile',
  imports: [MatGridListModule],
  templateUrl: './tuile.component.html',
  styleUrl: './tuile.component.scss'
})
export class TuileComponent {
  @Input() id: string;
  @Input() value: string;
  @Input() type: string;
  imagePath: string = "assets/tuile-base.png";

  isClicked(){
    console.log(this.id);
  }
}
