
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from './supabase.service';

export const authGuard: CanActivateFn = async () => {

  const auth = inject(SupabaseService);
  const router = inject(Router);

  if (!auth.configured) {
    return router.createUrlTree(['/login']);
  }

  try {

    const { data, error } = await auth.getSession();

    if (!error && data.session) {

      console.log('Sesión disponible.');

      return true;

    }

    return router.createUrlTree(['/login']);

  } catch (error) {

    console.error('Error al validar la sesión:', error);

    return router.createUrlTree(['/login']);

  }

};
