import { CdkDrag, CdkDropList, CdkDropListGroup, DragDropModule } from '@angular/cdk/drag-drop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { GameItem, GameItemTypes } from '@app/interfaces/GameObject';
import { Point } from '@app/interfaces/Point';

@Component({
    selector: 'app-object-toolbar',
    standalone: true,
    imports: [MatToolbarModule, DragDropModule, CdkDropListGroup, CdkDropList, CdkDrag, ScrollingModule],
    templateUrl: './object-toolbar.component.html',
    styleUrls: ['./object-toolbar.component.scss'],
})
export class ObjectToolbarComponent implements OnInit {
    draggedItem: GameItem;

    onDragStart(event: DragEvent,item: GameItem) {
    
            this.draggedItem = item;
            event.dataTransfer?.setData('gameItem', JSON.stringify(item)); 
            event.dataTransfer!.effectAllowed = 'move';
    }

    items: GameItem[] = [
        {
            id: 1,
            name: 'Speed Boost',
            type: GameItemTypes.ATTRIBUTE,
            description: 'Augmente la vitesse du joueur.',
            affectsAttribute: true,
            imagePath: 'assets/images/speedboost.png',
        },
        {
            id: 2,
            name: 'Shield',
            type: GameItemTypes.ATTRIBUTE,
            description: 'Augmente la défense du joueur.',
            affectsAttribute: true,
            imagePath: 'assets/images/shield.png',
        },
        {
            id: 3,
            name: 'Key',
            type: GameItemTypes.CONDITION,
            description: 'Ouvre une porte verrouillée.',
            //condition: (state) => state.hasKey,
            imagePath: 'assets/images/key.png',
        },
        {
            id: 4,
            name: 'Pass',
            type: GameItemTypes.CONDITION,
            description: 'Permet de traverser une zone spécifique.',
            //condition: (state) => state.hasPass,
            imagePath: 'assets/images/pass.png',
        },
        {
            id: 5,
            name: 'Teleport',
            type: GameItemTypes.FUNCTIONALITY,
            description: 'Permet de se téléporter.',
            modifyGame: () => console.log('Teleport activated!'),
            imagePath: 'assets/images/teleport.png',
        },
        {
            id: 6,
            name: 'Trap',
            type: GameItemTypes.FUNCTIONALITY,
            description: 'Déclenche un piège.',
            modifyGame: () => console.log('Trap triggered!'),
            imagePath: 'assets/images/trap.png',
        },
    ];
    numberOfObjects: number = 0;
    numberOfStartPoints: number = 0;
    flag: GameItem | null = null;
    mapSize: number = 0;
    gameMode: string = '';
    position: Point;

    constructor(private route: ActivatedRoute) {}

    ngOnInit() {
        this.route.queryParamMap.subscribe((params) => {
            // Use queryParamMap for normal query params
            this.mapSize = Number(params.get('gamesize')) || 0;
            this.gameMode = params.get('gamemode') || '';

            console.log('gameSize: ', this.mapSize);
            console.log('gameMode: ', this.gameMode);

            this.numberOfObjects = this.calculateNumberOfItems(this.mapSize);
            this.generateItems();
            console.log('Number of Objects: ', this.numberOfObjects);
            console.log('Items: ', this.items);

            if (this.isCaptureTheFlagMode()) {
                this.generateFlag();
            }
        });
    }

    generateFlag() {
        this.flag = {
            id: 14,
            name: 'Flag',
            type: GameItemTypes.FLAG,
            description: 'Le drapeau pour le mode Capture the Flag.',
            imagePath: 'assets/images/flag.png',
        };
        this.items.push(this.flag);
    }

    isCaptureTheFlagMode(): boolean {
        return this.gameMode == 'ctf';
    }
    
    addStartPoint() {
        const startPoint: GameItem = {
            id: this.items.length + 1,
            name: 'Start Point',
            type: GameItemTypes.STARTPOINT,
            description: 'Possible start point',
            imagePath: 'assets/images/startpoint.png',
        };

        this.numberOfStartPoints++;
        this.items = [...this.items, startPoint];
    }
    generateItems() {
        const allItems: GameItem[] = [
            { id: 7, name: 'Energy Core', type: GameItemTypes.RANDOM, description: 'Boosts stamina temporarily.', imagePath: 'assets/images/energycore.png' },
            {
                id: 8,
                name: 'Cloak',
                type: GameItemTypes.RANDOM,
                description: 'Grants temporary invisibility.',
                imagePath: 'assets/images/camouflagecloak.png',
            },
            { id: 9, name: 'Time Stopper', type: GameItemTypes.RANDOM, description: 'Freezes enemies temporarily.', imagePath: 'assets/images/timestopper.png' },
            { id: 10, name: 'Healing Totem', type: GameItemTypes.RANDOM, description: 'Heals allies over time.', imagePath: 'assets/images/healingtotem.png' },
            {
                id: 11,
                name: 'Power Crystal',
                type: GameItemTypes.RANDOM,
                description: 'A glowing purple crystal shard, radiating faint energy waves that symbolize immense power.',
                imagePath: 'assets/images/crystal.png',
            },
            { id: 12, name: 'Bomb', type: GameItemTypes.RANDOM, description: 'Deals explosive damage to nearby entities.', imagePath: 'assets/images/bomb.png' },
        ];

        const randomItems = this.getRandomItems(allItems, this.numberOfObjects);
        this.items = [...this.items, ...randomItems];

        for (let i = 0; i < this.numberOfObjects; i++) {
            this.addStartPoint();
        }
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
}

// put in another file pls
export const Items: GameItem[] = [

]
