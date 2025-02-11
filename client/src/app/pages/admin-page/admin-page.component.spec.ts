import { Component } from '@angular/core';
import { ComponentFixture, MetadataOverride, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { MapSize } from '@app/interfaces/game';
import { GameDataFormService } from '@app/services/game-data-form.service';
import { AdminPageComponent } from './admin-page.component';

import SpyObj = jasmine.SpyObj;
import { of } from 'rxjs';
import { GameCreateFormComponent } from '@app/components/game-create-form/game-create-form.component';

@Component({
    selector: 'app-home-button',
    standalone: true,
    template: '',
})
class MockHomeButtonComponent {}

@Component({
    selector: 'app-game-list',
    standalone: true,
    template: '',
})
export class MockGameListComponent {}

describe('AdminPageComponent', () => {
    let gameDataFormSpy: SpyObj<GameDataFormService>;
    let component: AdminPageComponent;
    let fixture: ComponentFixture<AdminPageComponent>;
    let routerSpy: SpyObj<Router>;
    let dialogSpy: SpyObj<MatDialog>;
    let snackBarSpy: SpyObj<MatSnackBar>;

    beforeEach(async () => {
        const overrideInfo: MetadataOverride<Component> = {
            add: {
                imports: [MockHomeButtonComponent, MockGameListComponent],
            },
            remove: {
                imports: [HomeButtonComponent, GameListComponent],
            },
        };
        TestBed.overrideComponent(AdminPageComponent, overrideInfo);
    });

    beforeEach(() => {
        gameDataFormSpy = jasmine.createSpyObj('GameDataFormService', ['deleteSelectedGame']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);

        TestBed.overrideProvider(GameDataFormService, { useValue: gameDataFormSpy });
        TestBed.overrideProvider(Router, { useValue: routerSpy });
        TestBed.overrideProvider(MatDialog, { useValue: dialogSpy });
        TestBed.overrideProvider(MatSnackBar, { useValue: snackBarSpy });

        fixture = TestBed.createComponent(AdminPageComponent);
        component = fixture.debugElement.componentInstance;
        fixture.autoDetectChanges();
    });

    it('should create the component without dependencies', () => {
        expect(component).toBeTruthy();
    });

    it('should call deleteSelectedGame on deleteGame', () => {
        component.deleteGame();
        expect(gameDataFormSpy.deleteSelectedGame).toHaveBeenCalled();
    });

    it('should set isAdmin to true on ngOnInit', () => {
        gameDataFormSpy.isAdmin = false;

        component.ngOnInit();
        expect(gameDataFormSpy.isAdmin).toBeTrue();
    });

    it('should navigate to edit game on navigateToEditGame', () => {
        const selectedGame = {
            id: '1',
            mode: 'easy',
            size: MapSize.SMALL, // assuming 'SMALL' is a valid value of the 'Size' enum
            name: 'Test Game',
            description: 'Test Description',
            imageUrl: 'test-url',
            lastModified: new Date(),
            isVisible: true,
            nStartPoints: 0,
            map: [],
        };
        gameDataFormSpy.selectedGame = selectedGame;

        component.navigateToEditGame();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/edit'], {
            queryParams: {
                gameId: selectedGame.id,
                gameMode: selectedGame.mode,
                gameSize: selectedGame.size,
            },
        });
    });

    it('should not navigate if no game is selected on navigateToEditGame', () => {
        gameDataFormSpy.selectedGame = null;

        component.navigateToEditGame();
        expect(routerSpy.navigate).not.toHaveBeenCalled();
    });

    it('should open dialog on openDialog', () => {
        const dialogRefSpy = jasmine.createSpyObj({ afterClosed: of(null) });
        dialogSpy.open.and.returnValue(dialogRefSpy);

        component.openDialog();
        expect(dialogSpy.open).toHaveBeenCalledWith(GameCreateFormComponent);
        expect(dialogRefSpy.afterClosed).toHaveBeenCalled();
    });

    it('should not navigate if no game is selected on navigateToEditGame', () => {
        gameDataFormSpy.selectedGame = null;

        component.navigateToEditGame();
        expect(routerSpy.navigate).not.toHaveBeenCalled();
    });
});
