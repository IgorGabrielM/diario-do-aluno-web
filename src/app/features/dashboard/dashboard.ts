import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { EscolasService, Escola } from '../../core/services/escolas.service';
import { TurmasService, Turma } from '../../core/services/turmas.service';
import { ProfessorasService, Professora } from '../../core/services/professoras.service';
import { AlunosService, Aluno } from '../../core/services/alunos.service';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador',
  diretora: 'Diretora',
  professora: 'Professora',
  professor: 'Professor',
};

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  auth = inject(AuthService);
  private escolasService = inject(EscolasService);
  private turmasService = inject(TurmasService);
  private professorasService = inject(ProfessorasService);
  private alunosService = inject(AlunosService);

  isAdmin = computed(() => this.auth.role() === 'admin');
  isDiretora = computed(() => this.auth.role() === 'diretora');
  isProfessora = computed(() => this.auth.role() === 'professora');
  showEscolaNoHeader = computed(() => this.isDiretora() || this.isProfessora());

  escolas = signal<Escola[]>([]);
  loadingEscolas = signal(false);
  errorEscolas = signal('');

  escolaVinculada = computed<Escola | null>(() => this.escolas()[0] ?? null);

  turmas = signal<Turma[]>([]);
  professoras = signal<Professora[]>([]);
  alunos = signal<Aluno[]>([]);
  loadingListas = signal(false);

  readonly diretoraTabs = [
    { id: 'turmas' as const, label: 'Turmas' },
    { id: 'professoras' as const, label: 'Professoras' },
    { id: 'alunos' as const, label: 'Alunos' },
  ];
  activeTab = signal<'turmas' | 'professoras' | 'alunos'>('turmas');

  activeItems = computed(() => {
    const tab = this.activeTab();
    if (tab === 'turmas') return this.turmas();
    if (tab === 'professoras') return this.professoras();
    return this.alunos();
  });

  get roleLabel(): string {
    const role = this.auth.role();
    return role ? (ROLE_LABELS[role] ?? role) : '';
  }

  turmasProfessora = signal<Turma[]>([]);
  loadingTurmasProfessora = signal(false);

  ngOnInit() {
    if (this.isAdmin() || this.showEscolaNoHeader()) {
      this.loadEscolas();
    }
    if (this.isProfessora()) {
      this.loadTurmasProfessora();
    }
  }

  private loadTurmasProfessora() {
    const userId = this.auth.user()?.id;
    if (!userId) return;
    this.loadingTurmasProfessora.set(true);
    this.turmasService.listByProfessora(userId).subscribe({
      next: (data) => {
        this.turmasProfessora.set(data);
        this.loadingTurmasProfessora.set(false);
      },
      error: () => this.loadingTurmasProfessora.set(false),
    });
  }

  loadEscolas() {
    this.loadingEscolas.set(true);
    this.errorEscolas.set('');
    this.escolasService.list().subscribe({
      next: (data) => {
        this.escolas.set(data);
        this.loadingEscolas.set(false);
        if (this.isDiretora() && data.length > 0) {
          this.loadListasDiretora(data[0].id);
        }
      },
      error: () => {
        this.errorEscolas.set('Erro ao carregar escolas.');
        this.loadingEscolas.set(false);
      },
    });
  }

  private loadListasDiretora(escolaId: string) {
    this.loadingListas.set(true);
    let pendentes = 3;
    const done = () => { if (--pendentes === 0) this.loadingListas.set(false); };

    this.turmasService.listByEscola(escolaId).subscribe({
      next: (data) => { this.turmas.set(data); done(); },
      error: () => done(),
    });
    this.professorasService.listByEscola(escolaId).subscribe({
      next: (data) => { this.professoras.set(data); done(); },
      error: () => done(),
    });
    this.alunosService.listByEscola(escolaId).subscribe({
      next: (data) => { this.alunos.set(data); done(); },
      error: () => done(),
    });
  }
}
