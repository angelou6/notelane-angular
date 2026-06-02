import {
  ApplicationConfig,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  inject,
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { catchError, firstValueFrom, of, tap } from 'rxjs';
import { AuthService } from './services/auth.service';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAppInitializer(() => {
      const auth = inject(AuthService);
      return firstValueFrom(
        auth.getCurrentUser().pipe(
          tap((user) => auth.setUser(user)),
          catchError(() => of(null)),
        ),
      ).then(() => undefined);
    }),
    provideRouter(routes),
    provideHttpClient(),
  ],
};
