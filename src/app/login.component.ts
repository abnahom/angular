import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  template: `
    <div style="text-align:center; margin-top:50px;">
      <h2>Login</h2>
      <button (click)="login()">Mock Login</button>
    </div>
  `
})
export class LoginComponent {
  constructor(private router: Router) {}
  login() {
    localStorage.setItem('mockAuth', 'true');
    this.router.navigate(['/pay']);
  }
}