import { Component, Input} from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { TuileComponent } from '../tuile/tuile.component';


@Component({
  selector: 'app-map',
  imports: [MatGridListModule, TuileComponent],
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss'
})
export class MapComponent {
  @Input()
  mapSize : number = 10; 

  num : number = 1;
  map: { id: string; value: string }[] = [];

  constructor() {}
  ngOnInit(){
    this.generateNewMap(); 
  }

  generateNewMap() {
    for (let row = 0; row < this.mapSize; row++) {
      for (let col = 0; col < this.mapSize; col++) {
        this.map.push({
          id: `${row};${col}`,
          value : `${this.num}`
        });
        this.num++;
      }
    }
  }

  
}
