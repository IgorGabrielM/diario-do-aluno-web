import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface TurmaProfessora {
  professoras: {
    id: string;
    nome: string;
    email?: string;
    telefone?: string;
  };
}

export interface Turma {
  id: string;
  nome: string;
  escola_id?: string;
  horarioEnvio?: string;
  turma_professoras?: TurmaProfessora[];
}

export interface CreateTurmaDto {
  escola_id: string;
  nome: string;
  professora_ids: string[];
  horarioEnvio: string;
}

@Injectable({ providedIn: 'root' })
export class TurmasService {
  private api = inject(ApiService);

  listByEscola(escolaId: string) {
    return this.api.get<Turma[]>(`/turmas?escola_id=${escolaId}`);
  }

  listByProfessora(professoraId: string) {
    return this.api.get<Turma[]>(`/turmas?professora_id=${professoraId}`);
  }

  getById(turmaId: string) {
    return this.api.get<Turma>(`/turmas/${turmaId}`);
  }

  create(dto: CreateTurmaDto) {
    return this.api.post<Turma>('/turmas', dto);
  }

  addProfessora(turmaId: string, professoraId: string) {
    return this.api.post<void>(`/turmas/${turmaId}/professoras/${professoraId}`, {});
  }

  removeProfessora(turmaId: string, professoraId: string) {
    return this.api.delete<void>(`/turmas/${turmaId}/professoras/${professoraId}`);
  }
}