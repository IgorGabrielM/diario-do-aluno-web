import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { EscolasService } from '../../core/services/escolas.service';

function cnpjValidator() {
  return (control: { value: string }) => {
    const raw = control.value?.replace(/\D/g, '');
    return raw?.length === 14 ? null : { cnpj: true };
  };
}

@Component({
  selector: 'app-escolas',
  imports: [ReactiveFormsModule, NgClass, RouterLink],
  templateUrl: './escolas.html',
})
export class Escolas {
  private fb = inject(FormBuilder);
  private service = inject(EscolasService);
  private router = inject(Router);

  form = this.fb.group({
    nome: ['', Validators.required],
    cnpj: ['', [Validators.required, cnpjValidator()]],
    logo: ['', Validators.required],
  });

  loading = signal(false);
  errorMessage = signal('');

  get nome() { return this.form.get('nome')!; }
  get cnpj() { return this.form.get('cnpj')!; }
  get logo() { return this.form.get('logo')!; }

  formatCnpj(event: Event) {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 14);
    let formatted = digits;
    if (digits.length > 2) formatted = digits.slice(0, 2) + '.' + digits.slice(2);
    if (digits.length > 5) formatted = formatted.slice(0, 6) + '.' + digits.slice(5);
    if (digits.length > 8) formatted = formatted.slice(0, 10) + '/' + digits.slice(8);
    if (digits.length > 12) formatted = formatted.slice(0, 15) + '-' + digits.slice(12);
    input.value = formatted;
    this.cnpj.setValue(formatted, { emitEvent: false });
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { nome, cnpj, logo } = this.form.getRawValue();

    this.service.create({ nome: nome!, cnpj: cnpj!, logo: logo! }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Erro ao criar escola. Tente novamente.');
      },
    });
  }
}