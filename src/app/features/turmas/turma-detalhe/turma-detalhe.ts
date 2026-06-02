import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TurmasService, Turma, TurmaProfessora } from '../../../core/services/turmas.service';
import { ProfessorasService, Professora } from '../../../core/services/professoras.service';
import { AlunosService, Aluno } from '../../../core/services/alunos.service';
import { DiariosService, Diario } from '../../../core/services/diarios.service';

type Tab = 'professoras' | 'alunos' | 'diarios';

const TABS: { id: Tab; label: string }[] = [
  { id: 'professoras', label: 'Professoras' },
  { id: 'alunos', label: 'Alunos' },
  { id: 'diarios', label: 'Diários' },
];

@Component({
  selector: 'app-turma-detalhe',
  imports: [RouterLink],
  templateUrl: './turma-detalhe.html',
})
export class TurmaDetalhe implements OnInit {
  private route = inject(ActivatedRoute);
  private turmasService = inject(TurmasService);
  private professorasService = inject(ProfessorasService);
  private alunosService = inject(AlunosService);
  private diariosService = inject(DiariosService);

  readonly tabs = TABS;
  turmaId = '';

  turma = signal<Turma | null>(null);
  activeTab = signal<Tab>('professoras');
  gerenciando = signal(false);

  professorasEscola = signal<Professora[]>([]);
  alunos = signal<Aluno[]>([]);
  diarios = signal<Diario[]>([]);

  loadingProfessoras = signal(false);
  loadingAlunos = signal(false);
  loadingDiarios = signal(false);
  error = signal('');
  actionLoading = signal<string | null>(null);

  // Professoras que estão na turma (extraídas de turma_professoras)
  professoras = computed(() =>
    (this.turma()?.turma_professoras ?? []).map((tp) => tp.professoras)
  );

  // Professoras da escola que ainda não estão na turma
  professorasDisponiveis = computed(() => {
    const ids = new Set((this.turma()?.turma_professoras ?? []).map((tp) => tp.professoras.id));
    return this.professorasEscola().filter((p) => !ids.has(p.id));
  });

  ngOnInit() {
    this.turmaId = this.route.snapshot.paramMap.get('id')!;
    const escolaIdParam = this.route.snapshot.queryParamMap.get('escola_id');

    if (escolaIdParam) {
      this.loadProfessorasEscola(escolaIdParam);
    }

    this.loadingProfessoras.set(true);
    this.turmasService.getById(this.turmaId).subscribe({
      next: (t) => {
        this.turma.set(t);
        this.loadingProfessoras.set(false);
        if (!escolaIdParam && t.escola_id) {
          this.loadProfessorasEscola(t.escola_id);
        }
      },
      error: () => {
        this.error.set('Erro ao carregar turma.');
        this.loadingProfessoras.set(false);
      },
    });
  }

  private loadProfessorasEscola(escolaId: string) {
    this.professorasService.listByEscola(escolaId).subscribe({
      next: (data) => this.professorasEscola.set(data),
    });
  }

  setTab(tab: Tab) {
    this.activeTab.set(tab);
    this.gerenciando.set(false);
    if (tab === 'alunos' && this.alunos().length === 0) this.loadAlunos();
    if (tab === 'diarios' && this.diarios().length === 0) this.loadDiarios();
  }

  loadAlunos() {
    this.loadingAlunos.set(true);
    this.error.set('');
    this.alunosService.listByTurma(this.turmaId).subscribe({
      next: (data) => { this.alunos.set(data); this.loadingAlunos.set(false); },
      error: () => { this.error.set('Erro ao carregar alunos.'); this.loadingAlunos.set(false); },
    });
  }

  loadDiarios() {
    this.loadingDiarios.set(true);
    this.error.set('');
    this.diariosService.listByTurma(this.turmaId).subscribe({
      next: (data) => { this.diarios.set(data); this.loadingDiarios.set(false); },
      error: () => { this.error.set('Erro ao carregar diários.'); this.loadingDiarios.set(false); },
    });
  }

  adicionarProfessora(professora: Professora) {
    this.actionLoading.set(professora.id);
    this.turmasService.addProfessora(this.turmaId, professora.id).subscribe({
      next: () => {
        const nova: TurmaProfessora = { professoras: professora };
        this.turma.update((t) => t
          ? { ...t, turma_professoras: [...(t.turma_professoras ?? []), nova] }
          : t
        );
        this.actionLoading.set(null);
      },
      error: () => this.actionLoading.set(null),
    });
  }

  removerProfessora(professora: Professora) {
    this.actionLoading.set(professora.id);
    this.turmasService.removeProfessora(this.turmaId, professora.id).subscribe({
      next: () => {
        this.turma.update((t) => t
          ? { ...t, turma_professoras: (t.turma_professoras ?? []).filter((tp) => tp.professoras.id !== professora.id) }
          : t
        );
        this.actionLoading.set(null);
      },
      error: () => this.actionLoading.set(null),
    });
  }

  removerAluno(aluno: Aluno) {
    this.actionLoading.set(aluno.id);
    this.alunosService.delete(aluno.id).subscribe({
      next: () => {
        this.alunos.update((list) => list.filter((a) => a.id !== aluno.id));
        this.actionLoading.set(null);
      },
      error: () => this.actionLoading.set(null),
    });
  }

  get loading() {
    const tab = this.activeTab();
    if (tab === 'professoras') return this.loadingProfessoras();
    if (tab === 'alunos') return this.loadingAlunos();
    return this.loadingDiarios();
  }

  activeItems(): { id: string; nome: string }[] {
    if (this.activeTab() === 'professoras') return this.professoras();
    return this.alunos();
  }
}
