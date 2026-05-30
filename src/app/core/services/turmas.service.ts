import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface Turma {
  id: string;
  nome: string;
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

  create(dto: CreateTurmaDto) {
    return this.api.post<Turma>('/turmas', dto);
  }
}