import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DiariosService, Diario, DiarioResposta } from '../../../core/services/diarios.service';

@Component({
  selector: 'app-diario-detalhe',
  imports: [],
  templateUrl: './diario-detalhe.html',
})
export class DiarioDetalhe implements OnInit {
  private diariosService = inject(DiariosService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  diario = signal<Diario | null>(null);
  loading = signal(false);

  readonly escalaNumeros = [1, 2, 3, 4, 5];

  respostas = computed(() => this.diario()?.diario_respostas ?? []);

  private alunoId = '';
  private turmaId = '';
  private escolaId = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.alunoId = this.route.snapshot.queryParamMap.get('aluno_id') ?? '';
    this.turmaId = this.route.snapshot.queryParamMap.get('turma_id') ?? '';
    this.escolaId = this.route.snapshot.queryParamMap.get('escola_id') ?? '';

    this.loading.set(true);
    this.diariosService.getById(id).subscribe({
      next: (d) => { this.diario.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  voltar() {
    if (this.alunoId) {
      const qp: Record<string, string> = {};
      if (this.turmaId) qp['turma_id'] = this.turmaId;
      if (this.escolaId) qp['escola_id'] = this.escolaId;
      this.router.navigate(['/alunos', this.alunoId], { queryParams: qp });
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  formatarData(data: string): string {
    if (!data) return '';
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  titulo(r: DiarioResposta): string {
    return r.diario_modelo_itens?.titulo ?? '';
  }

  tipo(r: DiarioResposta): string {
    return r.diario_modelo_itens?.tipo ?? 'texto';
  }
}
