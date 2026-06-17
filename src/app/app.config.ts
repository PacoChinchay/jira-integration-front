import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';
import { REQUEST_REPOSITORY_PORT } from './modules/requests/domain/request.repository.port';
import { RequestsHttpRepository } from './modules/requests/infrastructure/http/requests-http.repository';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideHttpClient(),
    { provide: REQUEST_REPOSITORY_PORT, useClass: RequestsHttpRepository },
  ],
};
