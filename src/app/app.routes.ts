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
    canActivate: [roleGuard(['admin', 'diretora'])],
    loadComponent: () =>
      import('./features/turmas/nova-turma/nova-turma').then((m) => m.NovaTurma),
  },
  {
    path: 'turmas/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/turmas/turma-detalhe/turma-detalhe').then((m) => m.TurmaDetalhe),
  },
  {
    path: 'professoras/nova',
    canActivate: [roleGuard(['admin', 'diretora'])],
    loadComponent: () =>
      import('./features/professoras/nova-professora/nova-professora').then((m) => m.NovaProfessora),
  },
  {
    path: 'alunos/novo',
    canActivate: [roleGuard(['admin', 'diretora', 'professora'])],
    loadComponent: () =>
      import('./features/alunos/novo-aluno/novo-aluno').then((m) => m.NovoAluno),
  },
  {
    path: 'alunos/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/alunos/aluno-detalhe/aluno-detalhe').then((m) => m.AlunoDetalhe),
  },
  {
    path: 'diarios/novo',
    canActivate: [roleGuard(['admin', 'diretora', 'professora'])],
    loadComponent: () =>
      import('./features/diarios/novo-diario/novo-diario').then((m) => m.NovoDiario),
  },
  {
    path: 'diarios/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/diarios/diario-detalhe/diario-detalhe').then((m) => m.DiarioDetalhe),
  },
  {
    path: 'diario-modelos/novo',
    canActivate: [roleGuard(['admin', 'diretora', 'professora'])],
    loadComponent: () =>
      import('./features/diario-modelos/novo-modelo/novo-modelo').then((m) => m.NovoModelo),
  },
  {
    path: 'diario-modelos/:id',
    canActivate: [roleGuard(['admin', 'diretora', 'professora'])],
    loadComponent: () =>
      import('./features/diario-modelos/editar-modelo/editar-modelo').then((m) => m.EditarModelo),
  },
];