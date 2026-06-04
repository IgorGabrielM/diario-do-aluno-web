import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { TurmasService } from '../../../core/services/turmas.service';
import { EscolasService, Escola } from '../../../core/services/escolas.service';
import { ProfessorasService, Professora } from '../../../core/services/professoras.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-nova-turma',
  imports: [ReactiveFormsModule, NgClass, RouterLink],
  templateUrl: './nova-turma.html',
})
export class NovaTurma implements OnInit {
  private fb = inject(FormBuilder);
  private turmasService = inject(TurmasService);
  private escolasService = inject(EscolasService);
  private professorasService = inject(ProfessorasService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  escolaFixa = computed(() => ['diretora', 'professora'].includes(this.auth.role() ?? ''));

  form = this.fb.group({
    escola_id: ['', Validators.required],
    nome: ['', Validators.required],
    horarioEnvio: ['', Validators.required],
  });

  escolas = signal<Escola[]>([]);
  professoras = signal<Professora[]>([]);
  selectedProfessoraIds = signal<Set<string>>(new Set());

  loadingEscolas = signal(false);
  loadingProfessoras = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  get escolaId() { return this.form.get('escola_id')!; }
  get nome() { return this.form.get('nome')!; }
  get horarioEnvio() { return this.form.get('horarioEnvio')!; }

  ngOnInit() {
    this.loadEscolas();

    const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');
    if (escolaIdParam) {
      this.form.get('escola_id')!.setValue(escolaIdParam);
      this.onEscolaChange(escolaIdParam);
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
          this.onEscolaChange(data[0].id);
        }
      },
      error: () => this.loadingEscolas.set(false),
    });
  }

  onEscolaChange(escolaId: string) {
    this.professoras.set([]);
    this.selectedProfessoraIds.set(new Set());
    if (!escolaId) return;

    this.loadingProfessoras.set(true);
    this.professorasService.listByEscola(escolaId).subscribe({
      next: (data) => {
        this.professoras.set(data);
        this.loadingProfessoras.set(false);
      },
      error: () => this.loadingProfessoras.set(false),
    });
  }

  toggleProfessora(id: string) {
    this.selectedProfessoraIds.update((set) => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  isProfessoraSelected(id: string) {
    return this.selectedProfessoraIds().has(id);
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { escola_id, nome, horarioEnvio } = this.form.getRawValue();

    const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');

    this.turmasService.create({
      escola_id: escola_id!,
      nome: nome!,
      horarioEnvio: horarioEnvio!,
      professora_ids: Array.from(this.selectedProfessoraIds()),
    }).subscribe({
      next: () => {
        const destino = escolaIdParam ? ['/escolas', escolaIdParam] : ['/dashboard'];
        this.router.navigate(destino, { replaceUrl: true });
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Erro ao criar turma. Tente novamente.');
      },
    });
  }
}
