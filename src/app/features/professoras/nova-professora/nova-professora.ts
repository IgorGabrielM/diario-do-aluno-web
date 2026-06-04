import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ProfessorasService } from '../../../core/services/professoras.service';
import { EscolasService, Escola } from '../../../core/services/escolas.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-nova-professora',
  imports: [ReactiveFormsModule, NgClass, RouterLink],
  templateUrl: './nova-professora.html',
})
export class NovaProfessora implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(ProfessorasService);
  private escolasService = inject(EscolasService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  escolaFixa = computed(() => ['diretora', 'professora'].includes(this.auth.role() ?? ''));

  form = this.fb.group({
    escola_id: ['', Validators.required],
    nome: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    cpf: ['', [Validators.required, Validators.minLength(14)]],
    telefone: ['', [Validators.required, Validators.minLength(14)]],
  });

  escolas = signal<Escola[]>([]);
  loadingEscolas = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  get escolaId() { return this.form.get('escola_id')!; }
  get nome() { return this.form.get('nome')!; }
  get email() { return this.form.get('email')!; }
  get cpf() { return this.form.get('cpf')!; }
  get telefone() { return this.form.get('telefone')!; }

  ngOnInit() {
    this.loadEscolas();
    const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');
    if (escolaIdParam) {
      this.form.get('escola_id')!.setValue(escolaIdParam);
    }
  }

  loadEscolas() {
    this.loadingEscolas.set(true);
    this.escolasService.list().subscribe({
      next: (data) => {
        this.escolas.set(data);
        this.loadingEscolas.set(false);
        if (this.escolaFixa() && data.length > 0) {
          this.form.get('escola_id')!.setValue(data[0].id);
          this.form.get('escola_id')!.disable();
        }
      },
      error: () => this.loadingEscolas.set(false),
    });
  }

  formatCpf(event: Event) {
    const input = event.target as HTMLInputElement;
    const d = input.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 3) v = d.slice(0, 3) + '.' + d.slice(3);
    if (d.length > 6) v = v.slice(0, 7) + '.' + d.slice(6);
    if (d.length > 9) v = v.slice(0, 11) + '-' + d.slice(9);
    input.value = v;
    this.cpf.setValue(v, { emitEvent: false });
  }

  formatTelefone(event: Event) {
    const input = event.target as HTMLInputElement;
    const d = input.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 0) v = '(' + d.slice(0, 2);
    if (d.length > 2) v += ') ' + d.slice(2, 7);
    if (d.length > 7) v += '-' + d.slice(7);
    input.value = v;
    this.telefone.setValue(v, { emitEvent: false });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { escola_id, nome, email, cpf, telefone } = this.form.getRawValue();

    const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');

    this.service.create({
      escola_id: escola_id!,
      nome: nome!,
      email: email!,
      cpf: cpf!.replace(/\D/g, ''),
      telefone: telefone!.replace(/\D/g, ''),
    }).subscribe({
      next: () => {
        const destino = escolaIdParam ? ['/escolas', escolaIdParam] : ['/dashboard'];
        this.router.navigate(destino, { replaceUrl: true });
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Erro ao cadastrar professora. Tente novamente.');
      },
    });
  }
}
