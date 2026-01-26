import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/layout/navbar.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, CommonModule],
  template: `
    <div class="min-h-screen flex flex-col">
      <app-navbar></app-navbar>
      <main class="flex-grow bg-slate-50">
        <router-outlet></router-outlet>
      </main>
      <footer class="bg-primary-navy text-gray-400 py-6 text-center text-sm border-t border-gray-800">
        <p>© 2024 Al Baraka Digital Banking. Secure & Reliable.</p>
      </footer>
    </div>
  `
})
export class AppComponent { }
