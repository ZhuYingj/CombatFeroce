import { Component } from '@angular/core';
import {MatToolbarModule} from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { GameItem } from '@app/interfaces/GameObject';
import { of, switchMap } from 'rxjs';

@Component({
  selector: 'app-object-toolbar',
  imports: [MatToolbarModule],
  templateUrl: './object-toolbar.component.html',
  styleUrl: './object-toolbar.component.scss'
})
export class ObjectToolbarComponent {

  items: GameItem[] = [];
  numberOfObjects:number;
  flag:GameItem;
  mapSize:number;
  gameMode:string;

  constructor(private route: ActivatedRoute){}

  ngOnInit() {
    const userDetail$= this.route.queryParamMap.pipe(
      switchMap(params => {
        this.mapSize = Number(params.get('gameSize'));
        this.gameMode= String(params.get('gamemode'));
  
        
        console.log("gameSize: ", this.mapSize);
        console.log("gameMode: ",this.gameMode );
  
        this.numberOfObjects = this.calculateNumberOfItems(this.mapSize);
        return of("done");
        })
    );
    userDetail$.subscribe(val=> console.log(val));
  } 


  generateItems() {
    const allItems: GameItem[] = [
      // Items qui altèrent les attributs
      { id: 1, name: 'Speed Boost', type: 'attribute', description: 'Augmente la vitesse du joueur.', affectsAttribute: true ,imagePath: "assets/speedboost.png"},
      { id: 2, name: 'Shield', type: 'attribute', description: 'Augmente la défense du joueur.', affectsAttribute: true ,imagePath: "assets/shield.png"},

      // Items conditionnels
      { id: 3, name: 'Key', type: 'condition', description: 'Ouvre une porte verrouillée.', condition: (state) => state.hasKey,imagePath: "assets/images/key.png" },
      { id: 4, name: 'Pass', type: 'condition', description: 'Permet de traverser une zone spécifique.', condition: (state) => state.hasPass,imagePath: "assets/pass.png" },

      // Items qui modifient le fonctionnement du jeu
      { id: 5, name: 'Teleport', type: 'functionality', description: 'Permet de se téléporter.', modifyGame: () => console.log('Teleport activated!'),imagePath: "assets/teleport.png" },
      { id: 6, name: 'Trap', type: 'functionality', description: 'Déclenche un piège.', modifyGame: () => console.log('Trap triggered!'),imagePath: "assets/trap.png" }
    ];

    
    this.items = this.getRandomItems(allItems, this.numberOfObjects);
    this.items=allItems;
  }

  getRandomItems(allItems: GameItem[], count: number): GameItem[] {
    return allItems.sort(() => Math.random() - 0.5).slice(0, count);
  }


calculateNumberOfItems(size: number): number {
  if (size <= 10) {
    return 2;
  } else if (size <= 15) {
    return 4; 
  } else {
    return 6;
  }
}

}
