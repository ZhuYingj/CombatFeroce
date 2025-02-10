import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, inject, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { GameItem, GameItemTypes} from '@app/interfaces/game-item';
import { Point } from '@app/interfaces/Point';
import { DragDropService } from '@app/services/drag-drop.service';
import { MapEditService } from '@app/services/map-edit.service';

@Component({
    selector: 'app-object-toolbar',
    standalone: true,
    imports: [MatToolbarModule, ScrollingModule],
    templateUrl: './object-toolbar.component.html',
    styleUrls: ['./object-toolbar.component.scss'],
})
export class ObjectToolbarComponent implements OnInit {

    draggedItem: GameItem;
    maxItemCount: number = 14;

    dragDropService = inject(DragDropService);
    mapEditService: MapEditService = inject(MapEditService);

    placedObjects = new Set<number>();

    remainingRandomObjects = 0;
    remainingStartPoints=0;

    gameItemTypes = GameItemTypes;

    items: GameItem[] = [
        {
            id: 1,
            name: 'Potion de vitesse',
            type: GameItemTypes.ATTRIBUTE,
            description: 'Une potion permettant de te donner de la vitesse !',
            affectsAttribute: true,
            imagePath: 'assets/images/speedboost.png',
        },
        {
            id: 2,
            name: 'Bouclier',
            type: GameItemTypes.ATTRIBUTE,
            description: 'Un bouclier permettant de te défendre contre tes ennemis !',
            affectsAttribute: true,
            imagePath: 'assets/images/bouclier.jpg',
        },
        {
            id: 3,
            name: 'Clé magique',
            type: GameItemTypes.CONDITION,
            description: 'Une clé magique pour accéder aux portes de tes ennemis !',
            //condition: (state) => state.hasKey,
            imagePath: 'assets/images/key.png',
        },
        {
            id: 4,
            name: 'Épée',
            type: GameItemTypes.CONDITION,
            description: 'Une épee permettant de combattre tes ennemis !',
            //condition: (state) => state.hasPass,
            imagePath: 'assets/images/epee.jpg',
        },
        {
            id: 5,
            name: 'Crystal de pouvoir',
            type: GameItemTypes.FUNCTIONALITY,
            description: 'Un crystal permettant de bouster ton pouvoir !',
            imagePath: 'assets/images/crystal.jpg',
        },
        {
            id: 6,
            name: 'Piège',
            type: GameItemTypes.FUNCTIONALITY,
            description: 'Un piège permettant de capturer tes ennemis !',
            modifyGame: () => console.log('Piège en place'),
            imagePath: 'assets/images/trap.png',
        },
        {
            id: 7,
            name: 'Objet aléatoire',
            type: GameItemTypes.RANDOM,
            description: 'Objet aléatoire magique.',
            modifyGame: () => console.log('Objet aléatoire'),
            imagePath: 'assets/images/random.png',
        },
        {
            id: 8,
            name: 'Point de départ',
            type: GameItemTypes.STARTPOINT,
            description: 'Point de départ',
            imagePath: 'assets/images/startpoint.png',
        },
    ];
    numberOfObjects: number = 0;
    numberOfStartPoints: number = 0;
    flag: GameItem | null = null;
    mapSize: number = 0;
    gameMode: string = '';
    position: Point;
    currentDescription: string | null = null;

    constructor(private route: ActivatedRoute) {}

    calculateNumberOfRandomItems(size: number): number {
        if (size === 10) {
            return 2;
        } else if (size === 15) {
            return 4;
        } else {
            return 6;
        }
    }

    onDragStart(event: DragEvent, item: GameItem) {
        if (this.placedObjects.has(item.id)) {
          event.preventDefault();
          console.log("Cannot drag! Item is placed:", item.name);
        } else {
          this.dragDropService.onDragStart(event, item);
          console.log(" Dragging item:", item.name);
        }
    }

    ngOnInit() {
        this.route.queryParamMap.subscribe((params) => {
           
            this.mapSize = Number(params.get('gamesize')) || 0;
            this.gameMode = params.get('gamemode') || '';

            this.numberOfObjects = this.calculateNumberOfItems(this.mapSize);
          
            console.log('Number of Objects: ', this.numberOfObjects);
            console.log('Items: ', this.items);

            if (this.isCaptureTheFlagMode()) {
                this.generateFlag();
            }
        });

        this.mapEditService.placedRandomObjects$.subscribe(count => {
            this.remainingRandomObjects = this.mapEditService.getRemainingRandomObjects();
            console.log("Remaining Random Objects:", this.remainingRandomObjects);
        });
        this.mapEditService.placedStartPoints$.subscribe(count => {
            this.remainingStartPoints= this.mapEditService.getRemainingStartPoints();
            console.log("Remaining startpoints:", this.remainingStartPoints);
        });

    }

    generateFlag() {
        this.flag = {
            id: 9,
            name: 'Drapeau',
            type: GameItemTypes.FLAG,
            description: 'Le drapeau pour le mode Capture the Flag.',
            imagePath: 'assets/images/drapeau.jpg',
        };
        this.items.push(this.flag);
    }

    isCaptureTheFlagMode(): boolean {
        return this.gameMode === 'ctf';
    }
    
    addStartPoint() {
        const startPoint: GameItem = {
            id: this.maxItemCount++,
            name: 'Start Point',
            type: GameItemTypes.STARTPOINT,
            description: 'Possible start point',
            imagePath: 'assets/images/startpoint.png',
        };

        this.numberOfStartPoints++;
        this.items = [...this.items, startPoint];
    }

    getRandomItems(allItems: GameItem[], count: number): GameItem[] {
        return allItems.sort(() => Math.random() - 0.5).slice(0, count);
    }

    calculateNumberOfItems(size: number): number {
        if (size === 10) {
            return 2;
        } else if (size === 15) {
            return 4;
        } else {
            return 6;
        }
    }
    showDescription(item:GameItem) {
        this.currentDescription=item.description;
    }
    hideDescription(){
        this.currentDescription=null;
    }
    
}

// put in another file pls
export const Items: GameItem[] = [

]

