import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { EscolasService, Escola } from '../../../core/services/escolas.service';
import { TurmasService, Turma } from '../../../core/services/turmas.service';
import { CoordenadoresService, Coordenadora } from '../../../core/services/coordenadoras.service';
import { ProfessorasService, Professora } from '../../../core/services/professoras.service';

type Tab = 'turmas' | 'coordenadoras' | 'professoras';

const TABS: { id: Tab; label: string }[] = [
  { id: 'turmas', label: 'Turmas' },
  { id: 'coordenadoras', label: 'Coordenadoras' },
  { id: 'professoras', label: 'Professoras' },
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

  canManageTurmas = computed(() => ['admin', 'coordenadora'].includes(this.auth.role() ?? ''));
  isAdmin = computed(() => this.auth.role() === 'admin');
  private turmasService = inject(TurmasService);
  private coordenadoresService = inject(CoordenadoresService);
  private professorasService = inject(ProfessorasService);

  readonly tabs = TABS;
  escolaId = '';

  escola = signal<Escola | null>(null);
  activeTab = signal<Tab>('turmas');

  turmas = signal<Turma[]>([]);
  coordenadoras = signal<Coordenadora[]>([]);
  professoras = signal<Professora[]>([]);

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

    const request$ = tab === 'turmas'
      ? this.turmasService.listByEscola(this.escolaId)
      : tab === 'coordenadoras'
        ? this.coordenadoresService.listByEscola(this.escolaId)
        : this.professorasService.listByEscola(this.escolaId);

    request$.subscribe({
      next: (data) => {
        if (tab === 'turmas') this.turmas.set(data as Turma[]);
        else if (tab === 'coordenadoras') this.coordenadoras.set(data as Coordenadora[]);
        else this.professoras.set(data as Professora[]);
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
    const tab = this.activeTab();
    if (tab === 'turmas') return this.turmas();
    if (tab === 'coordenadoras') return this.coordenadoras();
    return this.professoras();
  }
}