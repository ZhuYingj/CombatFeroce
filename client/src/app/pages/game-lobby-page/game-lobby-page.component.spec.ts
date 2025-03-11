// import { Component } from '@angular/core';
// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
// import { InGameService } from '@app/services/in-game-services/in-game.service';
// import { GameLobbyPageComponent } from './game-lobby-page.component';

// const LOBBY_CODE_LENGTH = 4;

// @Component({
//     selector: 'app-home-button',
//     standalone: true,
//     template: '',
// })
// class MockHomeButtonComponent {}

// describe('GameLobbyPageComponent', () => {
//     let component: GameLobbyPageComponent;
//     let fixture: ComponentFixture<GameLobbyPageComponent>;
//     let inGameServiceSpy: jasmine.SpyObj<InGameService>;
//     let spyGenerateLobbyCode: jasmine.Spy;

//     beforeEach(async () => {
//         inGameServiceSpy = jasmine.createSpyObj('InGameService', ['addPlayerToGame']);
//         await TestBed.configureTestingModule({
//             imports: [GameLobbyPageComponent],
//             providers: [{ provide: InGameService, useValue: inGameServiceSpy }],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         TestBed.overrideComponent(GameLobbyPageComponent, {
//             add: { imports: [MockHomeButtonComponent] },
//             remove: { imports: [HomeButtonComponent] },
//         });
//         fixture = TestBed.createComponent(GameLobbyPageComponent);
//         component = fixture.debugElement.componentInstance;
//         fixture.detectChanges();
//         spyGenerateLobbyCode = spyOn(component, 'generateLobbyCode').and.callThrough();
//         component.lobbyCode = '';
//         component.inGameService.lobbyCode = null;
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should generate a lobby code on ngOnInit if no code exists', () => {
//         component.ngOnInit();
//         expect(component.lobbyCode).toEqual(inGameServiceSpy.lobbyCode ?? '');
//         expect(spyGenerateLobbyCode).toHaveBeenCalled();
//     });

//     it('should not call generateLobbyCode if lobby code already exists', () => {
//         const mockCode = '1234';
//         inGameServiceSpy.lobbyCode = mockCode;
//         component.ngOnInit();

//         expect(component.lobbyCode).toBe(mockCode);
//         expect(spyGenerateLobbyCode).not.toHaveBeenCalled();
//     });

//     it('generateLobbyCode should generate a code that has a length of 4', () => {
//         component.ngOnInit();
//         expect(component.lobbyCode.length).toBe(LOBBY_CODE_LENGTH);
//     });

//     it('if no lobby code exists, lobby code should be assign correctly to service', () => {
//         component.ngOnInit();
//         expect(component.lobbyCode).toBe(inGameServiceSpy.lobbyCode ?? '');
//     });
// });
