import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { DiarioModelosService } from '../../../core/services/diario-modelos.service';
import { EscolasService, Escola } from '../../../core/services/escolas.service';
import { TurmasService, Turma } from '../../../core/services/turmas.service';

export const TIPOS_ITEM = [
  { value: 'texto', label: 'Texto livre' },
  { value: 'numero', label: 'Número' },
  { value: 'booleano', label: 'Sim / Não' },
  { value: 'imagem', label: 'Imagem (URL)' },
];

@Component({
  selector: 'app-novo-modelo',
  imports: [ReactiveFormsModule, NgClass, RouterLink],
  templateUrl: './novo-modelo.html',
})
export class NovoModelo implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(DiarioModelosService);
  private escolasService = inject(EscolasService);
  private turmasService = inject(TurmasService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly tiposItem = TIPOS_ITEM;

  form = this.fb.group({
    escola_id: ['', Validators.required],
    turma_id: ['', Validators.required],
    nome: ['', Validators.required],
    ativo: [true],
    itens: this.fb.array([this.createItemGroup()]),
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
  get itens() { return this.form.get('itens') as FormArray; }
  getItemGroup(i: number) { return this.itens.at(i) as FormGroup; }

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
      next: (d) => { this.escolas.set(d); this.loadingEscolas.set(false); },
      error: () => this.loadingEscolas.set(false),
    });
  }

  onEscolaChange(escolaId: string) {
    this.turmas.set([]);
    this.form.get('turma_id')!.setValue('');
    if (escolaId) this.loadTurmas(escolaId);
  }

  loadTurmas(escolaId: string, preselectId?: string) {
    this.loadingTurmas.set(true);
    this.turmasService.listByEscola(escolaId).subscribe({
      next: (d) => {
        this.turmas.set(d);
        if (preselectId) this.form.get('turma_id')!.setValue(preselectId);
        this.loadingTurmas.set(false);
      },
      error: () => this.loadingTurmas.set(false),
    });
  }

  createItemGroup(): FormGroup {
    return this.fb.group({
      titulo: ['', Validators.required],
      tipo: ['texto', Validators.required],
      obrigatorio: [false],
    });
  }

  addItem() {
    this.itens.push(this.createItemGroup());
  }

  removeItem(i: number) {
    if (this.itens.length > 1) this.itens.removeAt(i);
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading.set(true);
    this.errorMessage.set('');

    const v = this.form.getRawValue();
    this.service.create({
      turma_id: v.turma_id!,
      nome: v.nome!,
      ativo: v.ativo!,
      itens: (v.itens as any[]).map((item, i) => ({
        titulo: item.titulo,
        tipo: item.tipo,
        ordem: i + 1,
        obrigatorio: item.obrigatorio,
      })),
    }).subscribe({
      next: () => this.router.navigate(['/dashboard'], { replaceUrl: true }),
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Erro ao criar modelo. Tente novamente.');
      },
    });
  }
}
