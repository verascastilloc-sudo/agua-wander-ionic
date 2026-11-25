import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly client: SupabaseClient;
  readonly configured: boolean;
  constructor() {
    this.configured = environment.supabaseUrl.startsWith('https://') && !environment.supabaseUrl.includes('YOUR_PROJECT') && !environment.supabaseAnonKey.includes('YOUR_');
    this.client = createClient(this.configured ? environment.supabaseUrl : 'https://placeholder.supabase.co', this.configured ? environment.supabaseAnonKey : 'placeholder-key');
  }
  async signIn(email: string, password: string) {
    if (!this.configured) throw new Error('Primero configura las credenciales de Supabase en src/environments/environment.ts.');
    return this.client.auth.signInWithPassword({ email, password });
  }
  async signOut() { return this.client.auth.signOut(); }
  async getSession() { return this.client.auth.getSession(); }
}
