import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from './supabase.service';
export const authGuard: CanActivateFn = async () => {
  const auth = inject(SupabaseService);
  const router = inject(Router);
  if (!auth.configured) return true; // permite revisar el prototipo hasta conectar Supabase
  const { data } = await auth.getSession();
  return data.session ? true : router.createUrlTree(['/login']);
};
