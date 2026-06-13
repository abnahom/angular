

import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { routes } from './app.routes';
import { PendingTransactionGuard } from './pending-transaction.guard';
import { ApiKeyInterceptor } from './interceptor/api-key.interceptor';
import { AuthGuard } from './auth.guard';


export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: ApiKeyInterceptor, multi: true },
    AuthGuard,
    PendingTransactionGuard
  ]
};