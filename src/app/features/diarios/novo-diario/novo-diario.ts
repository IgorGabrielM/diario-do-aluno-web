import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { DiariosService } from '../../../core/services/diarios.service';
import { DiarioModelosService, DiarioModelo, DiarioModeloItem } from '../../../core/services/diario-modelos.service';
import { EscolasService, Escola } from '../../../core/services/escolas.service';
import { TurmasService, Turma } from '../../../core/services/turmas.service';
import { AlunosService, Aluno } from '../../../core/services/alunos.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-novo-diario',
  imports: [ReactiveFormsModule, NgClass, RouterLink],
  templateUrl: './novo-diario.html',
})
export class NovoDiario implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(DiariosService);
  private modelosService = inject(DiarioModelosService);
  private escolasService = inject(EscolasService);
  private turmasService = inject(TurmasService);
  private alunosService = inject(AlunosService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  escolaFixa = computed(() => ['diretora', 'professora'].includes(this.auth.role() ?? ''));

  form = this.fb.group({
    escola_id: ['', Validators.required],
    turma_id: ['', Validators.required],
    aluno_id: ['', Validators.required],
    modelo_id: ['', Validators.required],
    data: [new Date().toISOString().split('T')[0], Validators.required],
    respostas: this.fb.array([]),
  });

  escolas = signal<Escola[]>([]);
  turmas = signal<Turma[]>([]);
  alunos = signal<Aluno[]>([]);
  modelos = signal<DiarioModelo[]>([]);
  modeloItems = signal<DiarioModeloItem[]>([]);

  loadingEscolas = signal(false);
  loadingTurmas = signal(false);
  loadingAlunos = signal(false);
  loadingModelos = signal(false);
  loadingItems = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  get escolaId() { return this.form.get('escola_id')!; }
  get turmaId() { return this.form.get('turma_id')!; }
  get alunoId() { return this.form.get('aluno_id')!; }
  get modeloId() { return this.form.get('modelo_id')!; }
  get data() { return this.form.get('data')!; }
  get respostas() { return this.form.get('respostas') as FormArray; }
  getRespostaGroup(i: number) { return this.respostas.at(i) as FormGroup; }

  ngOnInit() {
    const turmaIdParam = this.route.snapshot.queryParamMap.get('turma_id');
    this.loadEscolas(turmaIdParam ?? undefined);
  }

  loadEscolas(preselectTurmaId?: string) {
    this.loadingEscolas.set(true);
    this.escolasService.list().subscribe({
      next: (d) => {
        this.escolas.set(d);
        this.loadingEscolas.set(false);
        if (this.escolaFixa() && d.length > 0) {
          const escolaId = d[0].id;
          this.form.get('escola_id')!.setValue(escolaId);
          this.form.get('escola_id')!.disable();
          this.loadTurmas(escolaId, preselectTurmaId);
        }
      },
      error: () => this.loadingEscolas.set(false),
    });
  }

  private loadTurmas(escolaId: string, preselectTurmaId?: string) {
    this.loadingTurmas.set(true);
    this.turmasService.listByEscola(escolaId).subscribe({
      next: (d) => {
        this.turmas.set(d);
        this.loadingTurmas.set(false);
        if (preselectTurmaId) {
          this.form.get('turma_id')!.setValue(preselectTurmaId);
          if (this.escolaFixa()) this.form.get('turma_id')!.disable();
          this.onTurmaChange(preselectTurmaId);
        }
      },
      error: () => this.loadingTurmas.set(false),
    });
  }

  onEscolaChange(escolaId: string) {
    this.turmas.set([]); this.alunos.set([]); this.modelos.set([]); this.modeloItems.set([]);
    this.form.patchValue({ turma_id: '', aluno_id: '', modelo_id: '' });
    this.respostas.clear();
    if (!escolaId) return;

    this.loadingTurmas.set(true);
    this.turmasService.listByEscola(escolaId).subscribe({
      next: (d) => { this.turmas.set(d); this.loadingTurmas.set(false); },
      error: () => this.loadingTurmas.set(false),
    });
  }

  onTurmaChange(turmaId: string) {
    this.alunos.set([]); this.modelos.set([]); this.modeloItems.set([]);
    this.form.patchValue({ aluno_id: '', modelo_id: '' });
    this.respostas.clear();
    if (!turmaId) return;

    this.loadingAlunos.set(true);
    this.alunosService.listByTurma(turmaId).subscribe({
      next: (d) => { this.alunos.set(d); this.loadingAlunos.set(false); },
      error: () => this.loadingAlunos.set(false),
    });

    this.loadingModelos.set(true);
    this.modelosService.listByTurma(turmaId).subscribe({
      next: (d) => { this.modelos.set(d); this.loadingModelos.set(false); },
      error: () => this.loadingModelos.set(false),
    });
  }

  onModeloChange(modeloId: string) {
    this.modeloItems.set([]);
    this.respostas.clear();
    if (!modeloId) return;

    this.loadingItems.set(true);
    this.modelosService.getById(modeloId).subscribe({
      next: (modelo) => {
        const items = modelo.itens ?? [];
        this.modeloItems.set(items);
        items.forEach((item) => {
          this.respostas.push(this.fb.group({
            item_id: [item.id],
            valor: ['', item.obrigatorio ? Validators.required : []],
            imagem_url: [''],
          }));
        });
        this.loadingItems.set(false);
      },
      error: () => this.loadingItems.set(false),
    });
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading.set(true);
    this.errorMessage.set('');

    const v = this.form.getRawValue();
    this.service.create({
      aluno_id: v.aluno_id!,
      modelo_id: v.modelo_id!,
      data: v.data!,
      respostas: (v.respostas as any[]).map((r) => ({
        item_id: r.item_id,
        valor: r.valor,
        ...(r.imagem_url ? { imagem_url: r.imagem_url } : {}),
      })),
    }).subscribe({
      next: () => this.router.navigate(['/dashboard'], { replaceUrl: true }),
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Erro ao salvar diário. Tente novamente.');
      },
    });
  }
}
