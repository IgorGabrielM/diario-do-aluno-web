import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface Aluno {
  id: string;
  nome: string;
  turma_id: string;
}

export interface CreateAlunoDto {
  escola_id: string;
  nome: string;
  turma_id: string;
  telefone_responsavel1: string;
  telefone_responsavel2?: string;
  telefone_responsavel3?: string;
  telefone_responsavel4?: string;
}

@Injectable({ providedIn: 'root' })
export class AlunosService {
  private api = inject(ApiService);

  listByEscola(escolaId: string) {
    return this.api.get<Aluno[]>(`/alunos?escola_id=${escolaId}`);
  }

  listByTurma(turmaId: string) {
    return this.api.get<Aluno[]>(`/alunos?turma_id=${turmaId}`);
  }

  create(dto: CreateAlunoDto) {
    return this.api.post<Aluno>('/alunos', dto);
  }

  delete(id: string) {
    return this.api.delete<void>(`/alunos/${id}`);
  }
}
