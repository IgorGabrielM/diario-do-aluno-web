import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface DiarioModeloItem {
  id: string;
  titulo: string;
  tipo: 'texto' | 'verdadeiro_falso' | 'escala' | 'imagem';
  ordem: number;
  obrigatorio: boolean;
}

export interface DiarioModelo {
  id: string;
  nome: string;
  turma_id: string;
  ativo: boolean;
  itens?: DiarioModeloItem[];
}

export interface CreateDiarioModeloDto {
  turma_id: string;
  nome: string;
  ativo: boolean;
  itens: { titulo: string; tipo: string; ordem: number; obrigatorio: boolean }[];
}

@Injectable({ providedIn: 'root' })
export class DiarioModelosService {
  private api = inject(ApiService);

  listByTurma(turmaId: string) {
    return this.api.get<DiarioModelo[]>(`/diario-modelos?turma_id=${turmaId}`);
  }

  getById(id: string) {
    return this.api.get<DiarioModelo>(`/diario-modelos/${id}`);
  }

  create(dto: CreateDiarioModeloDto) {
    return this.api.post<DiarioModelo>('/diario-modelos', dto);
  }

  addItem(modeloId: string, item: { titulo: string; tipo: string; ordem: number; obrigatorio: boolean }) {
    return this.api.post<DiarioModeloItem>(`/diario-modelos/${modeloId}/itens`, item);
  }
}
