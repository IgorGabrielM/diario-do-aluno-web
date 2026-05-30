import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { EscolasService, Escola } from '../../core/services/escolas.service';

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

  isAdmin = computed(() => this.auth.role() === 'admin');

  escolas = signal<Escola[]>([]);
  loadingEscolas = signal(false);
  errorEscolas = signal('');

  get roleLabel(): string {
    const role = this.auth.role();
    return role ? (ROLE_LABELS[role] ?? role) : '';
  }

  ngOnInit() {
    if (this.isAdmin()) {
      this.loadEscolas();
    }
  }

  loadEscolas() {
    this.loadingEscolas.set(true);
    this.errorEscolas.set('');
    this.escolasService.list().subscribe({
      next: (data) => {
        this.escolas.set(data);
        this.loadingEscolas.set(false);
      },
      error: () => {
        this.errorEscolas.set('Erro ao carregar escolas.');
        this.loadingEscolas.set(false);
      },
    });
  }
}
