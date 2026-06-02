import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface Diario {
  id: string;
  data: string;
  aluno_id: string;
  modelo_id: string;
  aluno?: { nome: string };
  modelo?: { nome: string };
}

export interface CreateDiarioDto {
  aluno_id: string;
  modelo_id: string;
  data: string;
  respostas: { item_id: string; valor: string; imagem_url?: string }[];
}

@Injectable({ providedIn: 'root' })
export class DiariosService {
  private api = inject(ApiService);

  listByTurma(turmaId: string) {
    return this.api.get<Diario[]>(`/diarios?turma_id=${turmaId}`);
  }

  create(dto: CreateDiarioDto) {
    return this.api.post<{ id: string }>('/diarios', dto);
  }
}
