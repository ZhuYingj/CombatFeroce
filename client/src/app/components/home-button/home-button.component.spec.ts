import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { HomeButtonComponent } from './home-button.component';
import { By } from '@angular/platform-browser';

const routes: Routes = [{ path: 'home', component: HomeButtonComponent }];

describe('HomeButtonComponent', () => {
    let component: HomeButtonComponent;
    let fixture: ComponentFixture<HomeButtonComponent>;
    let homeButton: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [HomeButtonComponent],
            providers: [provideRouter(routes)],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(HomeButtonComponent);
        component = fixture.componentInstance;
        homeButton = fixture.debugElement.nativeElement.querySelector('#home-button');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should have a router link to /home (the main-page)', () => {
        expect(homeButton).toBeTruthy();
        expect(homeButton.getAttribute('ng-reflect-router-link')).toBe('/home');
    });

    it('should emit a signal on click', () => {
        spyOn(component.homeButtonClicked, 'emit');
        const button = fixture.debugElement.query(By.css('#home-button')).nativeElement;
        button.click();
        fixture.detectChanges();
        expect(component.homeButtonClicked.emit).toHaveBeenCalled();
    });
});
