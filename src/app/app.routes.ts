import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'solicitud', pathMatch: 'full' },
  {
    path: 'solicitud',
    loadComponent: () =>
      import('./modules/requests/infrastructure/ui/request-form/request-form.component').then(
        (m) => m.RequestFormComponent,
      ),
  },
  {
    path: 'confirmacion/:id',
    loadComponent: () =>
      import('./modules/requests/infrastructure/ui/confirmation/confirmation.component').then(
        (m) => m.ConfirmationComponent,
      ),
  },
  {
    path: 'estado',
    loadComponent: () =>
      import('./modules/requests/infrastructure/ui/status/status.component').then(
        (m) => m.StatusComponent,
      ),
  },
  { path: '**', redirectTo: 'solicitud' },
];
