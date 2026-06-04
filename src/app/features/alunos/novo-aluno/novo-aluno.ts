import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AlunosService } from '../../../core/services/alunos.service';
import { EscolasService, Escola } from '../../../core/services/escolas.service';
import { TurmasService, Turma } from '../../../core/services/turmas.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-novo-aluno',
  imports: [ReactiveFormsModule, NgClass, RouterLink],
  templateUrl: './novo-aluno.html',
})
export class NovoAluno implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(AlunosService);
  private escolasService = inject(EscolasService);
  private turmasService = inject(TurmasService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  escolaFixa = computed(() => ['diretora', 'professora'].includes(this.auth.role() ?? ''));

  form = this.fb.group({
    escola_id: ['', Validators.required],
    turma_id: ['', Validators.required],
    nome: ['', Validators.required],
    telefone_responsavel1: ['', [Validators.required, Validators.minLength(14)]],
    telefone_responsavel2: [''],
    telefone_responsavel3: [''],
    telefone_responsavel4: [''],
  });

  escolas = signal<Escola[]>([]);
  turmas = signal<Turma[]>([]);
  loadingEscolas = signal(false);
  loadingTurmas = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  get escolaId() { return this.form.get('escola_id')!; }
  get turmaId() { return this.form.get('turma_id')!; }
  get nome() { return this.form.get('nome')!; }
  get tel1() { return this.form.get('telefone_responsavel1')!; }

  ngOnInit() {
    this.loadEscolas();

    const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');
    const turmaIdParam = this.route.snapshot.queryParamMap.get('turma_id');

    if (escolaIdParam) {
      this.form.get('escola_id')!.setValue(escolaIdParam);
      this.loadTurmas(escolaIdParam, turmaIdParam ?? undefined);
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
          this.loadTurmas(data[0].id);
        }
      },
      error: () => this.loadingEscolas.set(false),
    });
  }

  onEscolaChange(escolaId: string) {
    this.turmas.set([]);
    this.form.get('turma_id')!.setValue('');
    if (escolaId) this.loadTurmas(escolaId);
  }

  loadTurmas(escolaId: string, preselectTurmaId?: string) {
    this.loadingTurmas.set(true);
    this.turmasService.listByEscola(escolaId).subscribe({
      next: (data) => {
        this.turmas.set(data);
        if (preselectTurmaId) this.form.get('turma_id')!.setValue(preselectTurmaId);
        this.loadingTurmas.set(false);
      },
      error: () => this.loadingTurmas.set(false),
    });
  }

  formatTel(event: Event, field: string) {
    const input = event.target as HTMLInputElement;
    const d = input.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 0) v = '(' + d.slice(0, 2);
    if (d.length > 2) v += ') ' + d.slice(2, 7);
    if (d.length > 7) v += '-' + d.slice(7);
    input.value = v;
    this.form.get(field)!.setValue(v, { emitEvent: false });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const v = this.form.getRawValue();
    const clean = (t: string | null) => t ? t.replace(/\D/g, '') : undefined;

    const turmaIdParam = this.route.snapshot.queryParamMap.get('turma_id');
    const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');

    this.service.create({
      escola_id: v.escola_id!,
      nome: v.nome!,
      turma_id: v.turma_id!,
      telefone_responsavel1: clean(v.telefone_responsavel1)!,
      telefone_responsavel2: clean(v.telefone_responsavel2) || undefined,
      telefone_responsavel3: clean(v.telefone_responsavel3) || undefined,
      telefone_responsavel4: clean(v.telefone_responsavel4) || undefined,
    }).subscribe({
      next: () => {
        if (turmaIdParam) {
          const qp = escolaIdParam ? { escola_id: escolaIdParam } : {};
          this.router.navigate(['/turmas', turmaIdParam], { queryParams: qp, replaceUrl: true });
        } else if (escolaIdParam) {
          this.router.navigate(['/escolas', escolaIdParam], { replaceUrl: true });
        } else {
          this.router.navigate(['/dashboard'], { replaceUrl: true });
        }
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Erro ao cadastrar aluno. Tente novamente.');
      },
    });
  }
}
