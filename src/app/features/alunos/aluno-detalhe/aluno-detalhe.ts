import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AlunosService, Aluno } from '../../../core/services/alunos.service';
import { DiariosService, Diario } from '../../../core/services/diarios.service';

function formatTel(digits: string): string {
  if (!digits) return '';
  const d = digits.replace(/\D/g, '');
  if (d.length === 0) return '';
  let v = '(' + d.slice(0, 2);
  if (d.length > 2) v += ') ' + d.slice(2, 7);
  if (d.length > 7) v += '-' + d.slice(7, 11);
  return v;
}

@Component({
  selector: 'app-aluno-detalhe',
  imports: [ReactiveFormsModule, NgClass],
  templateUrl: './aluno-detalhe.html',
})
export class AlunoDetalhe implements OnInit {
  private fb = inject(FormBuilder);
  private alunosService = inject(AlunosService);
  private diariosService = inject(DiariosService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  alunoId = '';
  turmaId = '';
  escolaId = '';

  aluno = signal<Aluno | null>(null);
  diarios = signal<Diario[]>([]);
  loadingAluno = signal(false);
  loadingDiarios = signal(false);
  saving = signal(false);
  errorMessage = signal('');
  saveSuccess = signal(false);
  filtroData = signal('');

  form = this.fb.group({
    nome: ['', Validators.required],
    telefone_responsavel1: [''],
    telefone_responsavel2: [''],
    telefone_responsavel3: [''],
    telefone_responsavel4: [''],
  });

  get nome() { return this.form.get('nome')!; }

  ngOnInit() {
    this.alunoId = this.route.snapshot.paramMap.get('id')!;
    this.turmaId = this.route.snapshot.queryParamMap.get('turma_id') ?? '';
    this.escolaId = this.route.snapshot.queryParamMap.get('escola_id') ?? '';
    this.loadAluno();
    this.loadDiarios();
  }

  private loadAluno() {
    this.loadingAluno.set(true);
    this.alunosService.getById(this.alunoId).subscribe({
      next: (a) => {
        this.aluno.set(a);
        this.form.patchValue({
          nome: a.nome,
          telefone_responsavel1: formatTel(a.telefone_responsavel1 ?? ''),
          telefone_responsavel2: formatTel(a.telefone_responsavel2 ?? ''),
          telefone_responsavel3: formatTel(a.telefone_responsavel3 ?? ''),
          telefone_responsavel4: formatTel(a.telefone_responsavel4 ?? ''),
        });
        this.loadingAluno.set(false);
      },
      error: () => this.loadingAluno.set(false),
    });
  }

  loadDiarios(data?: string) {
    this.loadingDiarios.set(true);
    this.diariosService.listByAluno(this.alunoId, data).subscribe({
      next: (d) => { this.diarios.set(d); this.loadingDiarios.set(false); },
      error: () => this.loadingDiarios.set(false),
    });
  }

  onFiltroDataChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.filtroData.set(value);
    this.loadDiarios(value || undefined);
  }

  limparFiltro() {
    this.filtroData.set('');
    this.loadDiarios();
  }

  formatTelInput(event: Event, field: string) {
    const input = event.target as HTMLInputElement;
    const d = input.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 0) v = '(' + d.slice(0, 2);
    if (d.length > 2) v += ') ' + d.slice(2, 7);
    if (d.length > 7) v += '-' + d.slice(7);
    input.value = v;
    this.form.get(field)!.setValue(v, { emitEvent: false });
  }

  salvar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.errorMessage.set('');
    this.saveSuccess.set(false);

    const clean = (v: string | null) => v ? v.replace(/\D/g, '') || undefined : undefined;
    const v = this.form.getRawValue();

    this.alunosService.update(this.alunoId, {
      nome: v.nome!,
      telefone_responsavel1: clean(v.telefone_responsavel1) || undefined,
      telefone_responsavel2: clean(v.telefone_responsavel2),
      telefone_responsavel3: clean(v.telefone_responsavel3),
      telefone_responsavel4: clean(v.telefone_responsavel4),
    }).subscribe({
      next: (a) => {
        this.aluno.set(a);
        this.saving.set(false);
        this.saveSuccess.set(true);
        setTimeout(() => this.saveSuccess.set(false), 2500);
      },
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Erro ao salvar. Tente novamente.');
      },
    });
  }

  abrirDiario(diarioId: string) {
    const qp: Record<string, string> = { aluno_id: this.alunoId };
    if (this.turmaId) qp['turma_id'] = this.turmaId;
    if (this.escolaId) qp['escola_id'] = this.escolaId;
    this.router.navigate(['/diarios', diarioId], { queryParams: qp });
  }

  voltar() {
    if (this.turmaId) {
      const qp = this.escolaId ? { escola_id: this.escolaId } : {};
      this.router.navigate(['/turmas', this.turmaId], { queryParams: qp });
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  formatarData(data: string): string {
    if (!data) return '';
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }
}
