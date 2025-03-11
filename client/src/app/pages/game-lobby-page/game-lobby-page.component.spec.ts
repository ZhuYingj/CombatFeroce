import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { GameLobbyPageComponent } from './game-lobby-page.component';

@Component({
    selector: 'app-home-button',
    standalone: true,
    template: '',
})
class MockHomeButtonComponent {}

describe('GameLobbyPageComponent', () => {
    let component: GameLobbyPageComponent;
    let fixture: ComponentFixture<GameLobbyPageComponent>;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;
    //let spyGenerateLobbyCode: jasmine.Spy;

    beforeEach(async () => {
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['addPlayerToGame']);
        await TestBed.configureTestingModule({
            imports: [GameLobbyPageComponent],
            providers: [{ provide: InGameService, useValue: inGameServiceSpy }],
        }).compileComponents();
    });

    beforeEach(() => {
        TestBed.overrideComponent(GameLobbyPageComponent, {
            add: { imports: [MockHomeButtonComponent] },
            remove: { imports: [HomeButtonComponent] },
        });
        fixture = TestBed.createComponent(GameLobbyPageComponent);
        component = fixture.debugElement.componentInstance;
        fixture.detectChanges();
        if (component.inGameService.lobby) 
            component.inGameService.lobby.code = '';
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

});
