import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { EscolasService, Escola } from '../../../core/services/escolas.service';
import { TurmasService, Turma } from '../../../core/services/turmas.service';
import { ProfessorasService, Professora } from '../../../core/services/professoras.service';
import { AlunosService, Aluno } from '../../../core/services/alunos.service';

type Tab = 'turmas' | 'professoras' | 'alunos';

const TABS: { id: Tab; label: string }[] = [
  { id: 'turmas', label: 'Turmas' },
  { id: 'professoras', label: 'Professoras' },
  { id: 'alunos', label: 'Alunos' },
];

@Component({
  selector: 'app-escola-detalhe',
  imports: [RouterLink],
  templateUrl: './escola-detalhe.html',
})
export class EscolaDetalhe implements OnInit {
  private route = inject(ActivatedRoute);
  auth = inject(AuthService);
  private escolasService = inject(EscolasService);

  canManage = computed(() => ['admin', 'diretora'].includes(this.auth.role() ?? ''));
  private turmasService = inject(TurmasService);
  private professorasService = inject(ProfessorasService);
  private alunosService = inject(AlunosService);

  readonly tabs = TABS;
  escolaId = '';

  escola = signal<Escola | null>(null);
  activeTab = signal<Tab>('turmas');

  turmas = signal<Turma[]>([]);
  professoras = signal<Professora[]>([]);
  alunos = signal<Aluno[]>([]);

  loading = signal(false);
  error = signal('');

  private loaded = new Set<Tab>();

  ngOnInit() {
    this.escolaId = this.route.snapshot.paramMap.get('id')!;
    this.loadEscola();
    this.loadTab('turmas');
  }

  setTab(tab: Tab) {
    this.activeTab.set(tab);
    if (!this.loaded.has(tab)) {
      this.loadTab(tab);
    }
  }

  private loadEscola() {
    this.escolasService.getById(this.escolaId).subscribe({
      next: (e) => this.escola.set(e),
    });
  }

  private loadTab(tab: Tab) {
    this.loaded.add(tab);
    this.loading.set(true);
    this.error.set('');

    let request$: Observable<Turma[] | Professora[] | Aluno[]>;
    if (tab === 'turmas') request$ = this.turmasService.listByEscola(this.escolaId);
    else if (tab === 'professoras') request$ = this.professorasService.listByEscola(this.escolaId);
    else request$ = this.alunosService.listByEscola(this.escolaId);

    request$.subscribe({
      next: (data) => {
        if (tab === 'turmas') this.turmas.set(data as Turma[]);
        else if (tab === 'professoras') this.professoras.set(data as Professora[]);
        else this.alunos.set(data as Aluno[]);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Erro ao carregar dados.');
        this.loading.set(false);
      },
    });
  }

  retryTab() {
    this.loaded.delete(this.activeTab());
    this.loadTab(this.activeTab());
  }

  activeItems(): { id: string; nome: string }[] {
    if (this.activeTab() === 'turmas') return this.turmas();
    if (this.activeTab() === 'professoras') return this.professoras();
    return this.alunos();
  }
}
