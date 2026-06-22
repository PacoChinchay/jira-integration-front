import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { signal } from '@angular/core';
import { PublicClientApplication } from '@azure/msal-browser';
import { msalConfig, loginRequest } from './auth.config';
import { environment } from '../../../environments/environment';

export interface User {
  name: string;
  email: string;
  initials: string;
  role?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);
  private pca: PublicClientApplication | null = null;

  user = signal<User | null>(null);
  isAuthenticated = signal(false);

  constructor() {
    if (environment.skipAuth) {
      this.user.set({ name: 'Dev User', email: 'dev@delfosti.com', initials: 'DU', role: 'Desarrollo' });
      this.isAuthenticated.set(true);
    } else {
      this.initializeMsal();
    }
  }

  private async initializeMsal() {
    try {
      this.pca = new PublicClientApplication(msalConfig);
      await this.pca.initialize();
      this.checkUser();
    } catch (error) {
      console.error('Error initializing MSAL:', error);
    }
  }

  private checkUser() {
    if (!this.pca) return;
    const accounts = this.pca.getAllAccounts();
    if (accounts.length > 0) {
      this.setUserFromAccount(accounts[0]);
      this.isAuthenticated.set(true);
    }
  }

  private setUserFromAccount(account: any) {
    const name = account.name || account.username || 'Usuario';
    const email = account.username || account.mail || '';
    const initials = name
      .split(' ')
      .slice(0, 2)
      .map((part: string) => part[0])
      .join('')
      .toUpperCase();

    this.user.set({
      name,
      email,
      initials,
      role: 'Usuario',
    });
  }

  async login() {
    if (!this.pca) {
      console.error('MSAL not initialized');
      return;
    }
    try {
      const result = await this.pca.loginPopup(loginRequest);
      if (result) {
        this.setUserFromAccount(result.account);
        this.isAuthenticated.set(true);
        this.router.navigate(['/']);
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async logoutPopup() {
    if (!this.pca) return;
    try {
      await this.pca.logoutPopup();
      this.user.set(null);
      this.isAuthenticated.set(false);
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }

  logout() {
    this.user.set(null);
    this.isAuthenticated.set(false);
    if (environment.skipAuth) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.pca) {
      this.pca.logoutRedirect({ postLogoutRedirectUri: '/' }).catch(() => {
        this.router.navigate(['/login']);
      });
    } else {
      this.router.navigate(['/login']);
    }
  }
}
