import { provideHttpClient } from '@angular/common/http';
import { enableProdMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { Routes, provideRouter, withHashLocation } from '@angular/router';
import { AdminPageComponent } from '@app/pages/admin-page/admin-page.component';
import { AppComponent } from '@app/pages/app/app.component';
import { EditPageComponent } from '@app/pages/edit-page/edit-page.component';
import { GameLobbyPageComponent } from '@app/pages/game-lobby-page/game-lobby-page.component';
import { GamePageComponent } from '@app/pages/game-page/game-page.component';
import { JoinGamePageComponent } from '@app/pages/join-game-page/join-game-page.component';
import { MainPageComponent } from '@app/pages/main-page/main-page.component';
import { environment } from './environments/environment';
import { PlayGamePageComponent } from '@app/pages/play-game-page/play-game-page.component';
import { StatisticsPageComponent } from '@app/pages/statistics-page/statistics-page.component';

if (environment.production) {
    enableProdMode();
}

const routes: Routes = [
    { path: '', redirectTo: '/home', pathMatch: 'full' },
    { path: 'home', component: MainPageComponent },
    { path: 'game', component: GamePageComponent },
    { path: 'join', component: JoinGamePageComponent },
    { path: 'admin', component : AdminPageComponent},
    { path: 'edit', component : EditPageComponent},
    { path: 'edit/:parameter', component:EditPageComponent },
    { path: 'lobby', component : GameLobbyPageComponent},
    { path: 'play', component : PlayGamePageComponent},
    { path: 'statistics', component: StatisticsPageComponent },
    { path: '**', redirectTo: '/home' },
];

bootstrapApplication(AppComponent, {
    providers: [provideHttpClient(), provideRouter(routes, withHashLocation()), provideAnimations(), provideAnimationsAsync()],
    
})
