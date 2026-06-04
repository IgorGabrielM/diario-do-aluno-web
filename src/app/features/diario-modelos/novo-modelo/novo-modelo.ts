import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { DiarioModelosService } from '../../../core/services/diario-modelos.service';
import { EscolasService, Escola } from '../../../core/services/escolas.service';
import { AuthService } from '../../../core/services/auth.service';

export const TIPOS_ITEM = [
  { value: 'texto', label: 'Texto livre' },
  { value: 'verdadeiro_falso', label: 'Sim / Não' },
  { value: 'escala', label: 'Escala' },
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
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  escolaFixa = computed(() => ['diretora', 'professora'].includes(this.auth.role() ?? ''));

  readonly tiposItem = TIPOS_ITEM;

  form = this.fb.group({
    escola_id: ['', Validators.required],
    nome: ['', Validators.required],
    ativo: [true],
    itens: this.fb.array([this.createItemGroup()]),
  });

  escolas = signal<Escola[]>([]);
  loadingEscolas = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  get escolaId() { return this.form.get('escola_id')!; }
  get nome() { return this.form.get('nome')!; }
  get itens() { return this.form.get('itens') as FormArray; }
  getItemGroup(i: number) { return this.itens.at(i) as FormGroup; }

  ngOnInit() {
    this.loadEscolas();
  }

  loadEscolas() {
    this.loadingEscolas.set(true);
    this.escolasService.list().subscribe({
      next: (d) => {
        this.escolas.set(d);
        this.loadingEscolas.set(false);
        if (this.escolaFixa() && d.length > 0) {
          this.form.get('escola_id')!.setValue(d[0].id);
          this.form.get('escola_id')!.disable();
        } else {
          const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');
          if (escolaIdParam) {
            this.form.get('escola_id')!.setValue(escolaIdParam);
          }
        }
      },
      error: () => this.loadingEscolas.set(false),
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
    const turmaIdParam = this.route.snapshot.queryParamMap.get('turma_id');
    const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');
    if (turmaIdParam) {
      const qp = escolaIdParam ? { escola_id: escolaIdParam } : {};
      this.router.navigate(['/turmas', turmaIdParam], { queryParams: qp });
    } else if (escolaIdParam) {
      this.router.navigate(['/escolas', escolaIdParam]);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading.set(true);
    this.errorMessage.set('');

    const turmaIdParam = this.route.snapshot.queryParamMap.get('turma_id');
    const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');

    const v = this.form.getRawValue();
    this.service.create({
      escola_id: v.escola_id!,
      nome: v.nome!,
      ativo: v.ativo!,
      itens: (v.itens as any[]).map((item, i) => ({
        titulo: item.titulo,
        tipo: item.tipo,
        ordem: i + 1,
        obrigatorio: item.obrigatorio,
      })),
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
        this.errorMessage.set('Erro ao criar modelo. Tente novamente.');
      },
    });
  }
}
