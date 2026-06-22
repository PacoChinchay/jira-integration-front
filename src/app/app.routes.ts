import { Routes } from '@angular/router';
import { AuthGuard } from './modules/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./modules/auth/login.component').then(
        (m) => m.LoginComponent,
      ),
  },
  {
    path: '',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/requests/infrastructure/ui/ticket-selector/ticket-selector.component').then(
        (m) => m.TicketSelectorComponent,
      ),
  },
  {
    path: 'solicitud',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/requests/infrastructure/ui/request-form/request-form.component').then(
        (m) => m.RequestFormComponent,
      ),
  },
  {
    path: 'incidencia',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/requests/infrastructure/ui/incidencia-form/incidencia-form.component').then(
        (m) => m.IncidenciaFormComponent,
      ),
  },
  {
    path: 'aprovisionamiento',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/requests/infrastructure/ui/aprovisionamiento-form/aprovisionamiento-form.component').then(
        (m) => m.AprovisionamientoFormComponent,
      ),
  },
  {
    path: 'confirmacion/:id',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/requests/infrastructure/ui/confirmation/confirmation.component').then(
        (m) => m.ConfirmationComponent,
      ),
  },
  {
    path: 'estado',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/requests/infrastructure/ui/status/status.component').then(
        (m) => m.StatusComponent,
      ),
  },
  { path: '**', redirectTo: 'login' },
];
