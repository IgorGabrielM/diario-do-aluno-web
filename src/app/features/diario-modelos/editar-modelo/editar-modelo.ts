import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { DiarioModelosService } from '../../../core/services/diario-modelos.service';
import { TIPOS_ITEM } from '../novo-modelo/novo-modelo';

@Component({
  selector: 'app-editar-modelo',
  imports: [ReactiveFormsModule, NgClass],
  templateUrl: './editar-modelo.html',
})
export class EditarModelo implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(DiarioModelosService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly tiposItem = TIPOS_ITEM;

  modeloId = '';
  turmaId = '';
  escolaId = '';

  form = this.fb.group({
    nome: ['', Validators.required],
    ativo: [true],
    itens: this.fb.array([]),
  });

  get nome() { return this.form.get('nome')!; }
  get itens() { return this.form.get('itens') as FormArray; }
  getItemGroup(i: number) { return this.itens.at(i) as FormGroup; }

  loadingModelo = signal(false);
  loading = signal(false);
  deleting = signal(false);
  confirmandoExclusao = signal(false);
  errorMessage = signal('');

  ngOnInit() {
    this.modeloId = this.route.snapshot.paramMap.get('id')!;
    this.turmaId = this.route.snapshot.queryParamMap.get('turma_id') ?? '';
    this.escolaId = this.route.snapshot.queryParamMap.get('escola_id') ?? '';
    this.loadModelo();
  }

  private loadModelo() {
    this.loadingModelo.set(true);
    this.service.getById(this.modeloId).subscribe({
      next: (modelo) => {
        this.form.patchValue({ nome: modelo.nome, ativo: modelo.ativo });
        this.itens.clear();
        (modelo.diario_modelo_itens ?? [])
          .sort((a, b) => a.ordem - b.ordem)
          .forEach((item) => {
            this.itens.push(this.fb.group({
              titulo: [item.titulo, Validators.required],
              tipo: [item.tipo, Validators.required],
              obrigatorio: [item.obrigatorio],
            }));
          });
        this.loadingModelo.set(false);
      },
      error: () => this.loadingModelo.set(false),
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

  voltar() {
    if (this.turmaId) {
      const qp = this.escolaId ? { escola_id: this.escolaId } : {};
      this.router.navigate(['/turmas', this.turmaId], { queryParams: qp });
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  excluir() {
    this.deleting.set(true);
    this.service.delete(this.modeloId).subscribe({
      next: () => this.voltar(),
      error: () => {
        this.deleting.set(false);
        this.errorMessage.set('Erro ao excluir modelo. Tente novamente.');
      },
    });
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading.set(true);
    this.errorMessage.set('');

    const v = this.form.getRawValue();
    this.service.update(this.modeloId, {
      nome: v.nome!,
      ativo: v.ativo!,
      itens: (v.itens as any[]).map((item, i) => ({
        titulo: item.titulo,
        tipo: item.tipo,
        ordem: i + 1,
        obrigatorio: item.obrigatorio,
      })),
    }).subscribe({
      next: () => this.voltar(),
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Erro ao salvar modelo. Tente novamente.');
      },
    });
  }
}
