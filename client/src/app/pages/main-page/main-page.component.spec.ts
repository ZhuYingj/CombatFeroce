import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Routes, provideRouter } from '@angular/router';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';
import { MainPageComponent } from '@app/pages/main-page/main-page.component';

const routes: Routes = [];

describe('MainPageComponent', () => {
    let component: MainPageComponent;
    let fixture: ComponentFixture<MainPageComponent>;
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MainPageComponent],
            providers: [provideHttpClientTesting(), provideRouter(routes)],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(MainPageComponent);
        component = fixture.debugElement.componentInstance;
        fixture.autoDetectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it("should have as title 'LOG2990'", () => {
        expect(component.title).toEqual('LOG2990');
    });

    it('should navigate to /game by default', () => {
        spyOn(component['router'], 'navigate');
        component.navigateToGameOrLobby();
        expect(component['router'].navigate).toHaveBeenCalledWith(['/game']);
    });

    it('should navigate to /lobby if a game has already been selected', () => {
        spyOn(component['router'], 'navigate');
        component['inGameService'].selectedGame = {} as Game;
        component['inGameService'].players = [{} as FormPlayer];

        component.navigateToGameOrLobby();
        expect(component['router'].navigate).toHaveBeenCalledWith(['/lobby']);
    });
});
