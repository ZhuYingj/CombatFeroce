import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { GameCreateFormComponent } from './game-create-form.component';
import SpyObj = jasmine.SpyObj;

describe('GameCreateFormComponent', () => {
    let component: GameCreateFormComponent;
    let fixture: ComponentFixture<GameCreateFormComponent>;
    let routerSpy: SpyObj<Router>;
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [GameCreateFormComponent, BrowserAnimationsModule],
        }).compileComponents();
    });

    beforeEach(() => {
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        TestBed.overrideProvider(Router, { useValue: routerSpy });
        fixture = TestBed.createComponent(GameCreateFormComponent);
        component = fixture.debugElement.componentInstance;
        fixture.autoDetectChanges();
    });

    it('should create without dependencies', () => {
        expect(component).toBeTruthy();
    });
    
    it('should only redirect to /edit with queries after submit', () => {
        expect(component['gameModeSelected']).toBeFalsy();
        expect(component['gameSizeSelected']).toBeFalsy();
        component.submitMap();

        expect(routerSpy.navigate).not.toHaveBeenCalled();

        component.createForm.controls['gamemode'].setValue('classic');
        component.createForm.controls['mapsize'].setValue('10');

        component.submitMap();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/edit'], {
            queryParams: { gamemode: component['gameModeSelected'], gamesize: component['gameSizeSelected'] },
        });
    });
});
