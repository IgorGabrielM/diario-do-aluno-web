import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, NgClass],
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  loading = signal(false);
  showPassword = signal(false);
  errorMessage = signal('');

  get email() {
    return this.form.get('email')!;
  }

  get password() {
    return this.form.get('password')!;
  }

  togglePassword() {
    this.showPassword.update((v) => !v);
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { email, password } = this.form.getRawValue();
    const { error } = await this.auth.signIn(email!, password!);

    this.loading.set(false);

    if (error) {
      this.errorMessage.set(this.friendlyError(error.message));
      return;
    }

    this.router.navigate(['/dashboard']);
  }

  private friendlyError(message: string): string {
    if (message.includes('Invalid login credentials')) {
      return 'E-mail ou senha incorretos.';
    }
    if (message.includes('Email not confirmed')) {
      return 'Confirme seu e-mail antes de entrar.';
    }
    if (message.includes('Too many requests')) {
      return 'Muitas tentativas. Aguarde alguns minutos.';
    }
    return 'Erro ao entrar. Tente novamente.';
  }
}
