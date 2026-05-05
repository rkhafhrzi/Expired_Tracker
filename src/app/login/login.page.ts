import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrls: ['login.page.scss'],
  standalone: false,
})
export class LoginPage {
  constructor(private router: Router) {}

  ionViewWillEnter(): void {
    const session = localStorage.getItem('et_session');
    if (session) {
      this.router.navigate(['/home'], { replaceUrl: true });
    }
  }

  continue(): void {
    // Simulate login for guest to bypass auth guard and provide user context
    localStorage.setItem('et_session', JSON.stringify({ username: 'guest', displayName: 'Guest' }));
    this.router.navigate(['/home'], { replaceUrl: true });
  }
}
