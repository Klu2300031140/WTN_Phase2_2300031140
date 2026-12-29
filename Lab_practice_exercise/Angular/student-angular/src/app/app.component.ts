import { Component } from '@angular/core'
import { RouterLink, RouterOutlet } from '@angular/router'

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <header><h1>Student Management – Angular</h1>
      <nav><a routerLink="/">Home</a><a routerLink="/students">Students</a><a routerLink="/register">Register</a></nav>
    </header>
    <main><router-outlet /></main>
  `
})
export class AppComponent {}
