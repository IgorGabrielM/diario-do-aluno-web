import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface Professora {
  id: string;
  nome: string;
  email?: string;
}

export interface CreateProfessoraDto {
  escola_id: string;
  nome: string;
  email: string;
  cpf: string;
  telefone: string;
}

@Injectable({ providedIn: 'root' })
export class ProfessorasService {
  private api = inject(ApiService);

  listByEscola(escolaId: string) {
    return this.api.get<Professora[]>(`/professoras?escola_id=${escolaId}`);
  }

  listByTurma(turmaId: string) {
    return this.api.get<Professora[]>(`/professoras?turma_id=${turmaId}`);
  }

  create(dto: CreateProfessoraDto) {
    return this.api.post<Professora>('/professoras', dto);
  }
}
