import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Session, User, AuthError } from '@supabase/supabase-js';
import { jwtDecode } from 'jwt-decode';
import { SupabaseService } from './supabase.service';

export type AuthResult = { error: AuthError | null };

interface JwtPayload {
  app_metadata: { role: string };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private supabase = inject(SupabaseService).client;
  private router = inject(Router);

  private _session = signal<Session | null>(null);
  private _loading = signal(true);

  readonly session = this._session.asReadonly();
  readonly user = computed<User | null>(() => this._session()?.user ?? null);
  readonly isAuthenticated = computed(() => !!this._session());
  readonly isLoading = this._loading.asReadonly();
  readonly role = computed<string | null>(() => {
    const token = this._session()?.access_token;
    if (!token) return null;
    try {
      return jwtDecode<JwtPayload>(token).app_metadata?.role ?? null;
    } catch {
      return null;
    }
  });

  constructor() {
    this.supabase.auth.getSession().then(({ data }) => {
      this._session.set(data.session);
      this._loading.set(false);
    });

    this.supabase.auth.onAuthStateChange((_, session) => {
      this._session.set(session);
    });
  }

  async signIn(email: string, password: string): Promise<AuthResult> {
    const { error } = await this.supabase.auth.signInWithPassword({ email, password });
    return { error };
  }

  async signOut(): Promise<void> {
    await this.supabase.auth.signOut();
    this.router.navigate(['/login']);
  }
}
