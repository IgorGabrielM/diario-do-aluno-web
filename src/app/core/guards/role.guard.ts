import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, map, take } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const roleGuard = (allowedRoles: string[]): CanActivateFn =>
  () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    return toObservable(auth.isLoading).pipe(
      filter((loading) => !loading),
      take(1),
      map(() => {
        const role = auth.role();
        if (role && allowedRoles.includes(role)) return true;
        return router.createUrlTree(['/dashboard']);
      }),
    );
  };
