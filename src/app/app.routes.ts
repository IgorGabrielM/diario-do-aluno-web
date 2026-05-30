import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'escolas',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/escolas/escolas').then((m) => m.Escolas),
  },
  {
    path: 'escolas/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/escolas/escola-detalhe/escola-detalhe').then((m) => m.EscolaDetalhe),
  },
  {
    path: 'turmas/nova',
    canActivate: [roleGuard(['admin', 'coordenadora'])],
    loadComponent: () =>
      import('./features/turmas/nova-turma/nova-turma').then((m) => m.NovaTurma),
  },
  {
    path: 'coordenadoras/nova',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () =>
      import('./features/coordenadoras/nova-coordenadora/nova-coordenadora').then((m) => m.NovaCoordenadora),
  },
  {
    path: 'professoras/nova',
    canActivate: [roleGuard(['admin', 'coordenadora'])],
    loadComponent: () =>
      import('./features/professoras/nova-professora/nova-professora').then((m) => m.NovaProfessora),
  },
  {
    path: 'alunos/novo',
    canActivate: [roleGuard(['admin', 'coordenadora', 'professora'])],
    loadComponent: () =>
      import('./features/alunos/novo-aluno/novo-aluno').then((m) => m.NovoAluno),
  },
  {
    path: 'diario-modelos/novo',
    canActivate: [roleGuard(['admin', 'coordenadora', 'professora'])],
    loadComponent: () =>
      import('./features/diario-modelos/novo-modelo/novo-modelo').then((m) => m.NovoModelo),
  },
  {
    path: 'diarios/novo',
    canActivate: [roleGuard(['admin', 'coordenadora', 'professora'])],
    loadComponent: () =>
      import('./features/diarios/novo-diario/novo-diario').then((m) => m.NovoDiario),
  },
];