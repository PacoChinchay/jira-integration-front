import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth.service';
import { IconPipe } from '../../shared/pipes/icon.pipe';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, IconPipe],
  template: `
    <div class="login">
      <!-- Left pane: Brand -->
      <div class="login__brandpane">
        <div class="login__grid"></div>
        <div class="login__bz">
          <div class="login__brandrow">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style="color: var(--text);">
              <path d="M16 2L6 8v6c0 7.2 4.8 13.2 10 14.4 5.2-1.2 10-7.2 10-14.4V8l-10-6z" fill="currentColor"/>
            </svg>
          </div>
          <div class="login__tag">
            Gestiona tus <em>tickets y cambios</em> de tecnología sin fricción
          </div>
          <div class="login__list">
            <div class="login__li">
              <span [innerHTML]="'zap' | icon:18"></span>
              Pases a producción con flujo ITIL completo
            </div>
            <div class="login__li">
              <span [innerHTML]="'bug' | icon:18"></span>
              Incidencias clasificadas por severidad
            </div>
            <div class="login__li">
              <span [innerHTML]="'sparkles' | icon:18"></span>
              Aprovisionamiento de recursos y accesos
            </div>
            <div class="login__li">
              <span [innerHTML]="'external' | icon:18"></span>
              Sincronización automática con Jira · Delfosti
            </div>
          </div>
        </div>
        <div class="login__footer">© 2026 Hermes · Delfosti</div>
      </div>

      <!-- Right pane: Form -->
      <div class="login__formpane">
        <div class="login__form">
          <div style="margin-bottom: 36px">
            <div class="eyebrow">Portal de tickets</div>
            <h1 style="font-size: 27px; font-weight: 700; letter-spacing: -0.025em; margin: 0 0 10px; color: var(--text); line-height: 1.15">
              Bienvenido a Hermes
            </h1>
            <p style="color: var(--text-2); font-size: 14.5px; margin: 0; line-height: 1.65">
              Inicia sesión con tu cuenta corporativa de Microsoft para acceder al portal de gestión de tickets.
            </p>
          </div>

          <button (click)="handleLogin()" [disabled]="loading()" class="ms-login-btn" type="button">
            @if (loading()) {
              <span [innerHTML]="'refresh' | icon:19" class="spin"></span>
              <span>Verificando identidad…</span>
            } @else {
              <svg width="20" height="20" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg" fill="currentColor" style="color: inherit;">
                <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
                <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
                <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
                <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
              </svg>
              <span>Continuar con Microsoft</span>
            }
          </button>

          <div class="login-sep">
            <span class="login-sep__line"></span>
            <span class="login-sep__txt">Autenticación corporativa</span>
            <span class="login-sep__line"></span>
          </div>

          <div class="entra-notice">
            <div class="entra-notice__icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L3 6v6c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V6L12 2z" fill="#0078d4" opacity="0.18"/>
                <path d="M12 2L3 6v6c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V6L12 2z" stroke="#0078d4" stroke-width="1.6" stroke-linejoin="round" fill="none"/>
                <path d="M9 12l2 2 4-4" stroke="#0078d4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div>
              <div style="font-size: 13.5px; font-weight: 600; color: var(--text)">Microsoft Entra ID</div>
              <div style="font-size: 12.5px; color: var(--text-3); margin-top: 2px; line-height: 1.5">
                Tu identidad es gestionada por el directorio corporativo de la organización.
              </div>
            </div>
          </div>

          <p style="font-size: 12.5px; color: var(--text-3); text-align: center; margin-top: 28px; line-height: 1.65">
            Al acceder aceptas los <a href="#" class="link">términos de uso</a> de la plataforma Hermes.
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [],
})
export class LoginComponent {
  private authService = inject(AuthService);

  loading = signal(false);

  handleLogin() {
    this.loading.set(true);
    this.authService.login().then(() => {
      // MSAL maneja el redirect automáticamente
      this.loading.set(false);
    }).catch(() => {
      this.loading.set(false);
    });
  }
}
