import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, inject, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { GameItem, GameItemTypes} from '@app/interfaces/GameObject';
import { Point } from '@app/interfaces/point';
import { DragDropService } from '@app/services/drag-drop.service';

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
            type: GameItemTypes.RANDOM,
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
            type: GameItemTypes.FUNCTIONALITY,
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

    ngOnInit() {
        this.route.queryParamMap.subscribe((params) => {
            // Use queryParamMap for normal query params
            this.mapSize = Number(params.get('gamesize')) || 0;
            this.gameMode = params.get('gamemode') || '';

            // console.log('gameSize: ', this.mapSize);
            // console.log('gameMode: ', this.gameMode);

            this.numberOfObjects = this.calculateNumberOfItems(this.mapSize);
            //this.generateItems();
            console.log('Number of Objects: ', this.numberOfObjects);
            console.log('Items: ', this.items);

            if (this.isCaptureTheFlagMode()) {
                this.generateFlag();
            }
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
    // generateItems() {
    //     // const allItems: GameItem[] = [
    //     //     { id: 7, name: 'Energy Core', type: GameItemTypes.RANDOM, description: 'Boosts stamina temporarily.', imagePath: 'assets/images/energycore.png' },
    //     //     {
    //     //         id: 8,
    //     //         name: 'Cloak',
    //     //         type: GameItemTypes.RANDOM,
    //     //         description: 'Grants temporary invisibility.',
    //     //         imagePath: 'assets/images/camouflagecloak.png',
    //     //     },
    //     //     { id: 9, name: 'Time Stopper', type: GameItemTypes.RANDOM, description: 'Freezes enemies temporarily.', imagePath: 'assets/images/timestopper.png' },
    //     //     { id: 10, name: 'Healing Totem', type: GameItemTypes.RANDOM, description: 'Heals allies over time.', imagePath: 'assets/images/healingtotem.png' },
    //     //     {
    //     //         id: 11,
    //     //         name: 'Power Crystal',
    //     //         type: GameItemTypes.RANDOM,
    //     //         description: 'A glowing purple crystal shard, radiating faint energy waves that symbolize immense power.',
    //     //         imagePath: 'assets/images/crystal.jpg',
    //     //     },
    //     //     { id: 12, name: 'Bomb', type: GameItemTypes.RANDOM, description: 'Deals explosive damage to nearby entities.', imagePath: 'assets/images/bomb.png' },
    //     // ];

    //     const randomItems = this.getRandomItems(this.items, this.numberOfObjects);
    //     this.items = [...this.items, ...randomItems];

    //     for (let i = 0; i < this.numberOfObjects; i++) {
    //         this.addStartPoint();
    //     }
    // }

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
    hideDescription(item:GameItem){
        this.currentDescription=null;
    }
    
}

// put in another file pls
export const Items: GameItem[] = [

]

