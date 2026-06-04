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
  escola_id: string;
  ativo: boolean;
  diario_modelo_itens?: DiarioModeloItem[];
}

export interface CreateDiarioModeloDto {
  escola_id: string;
  nome: string;
  ativo: boolean;
  itens: { titulo: string; tipo: string; ordem: number; obrigatorio: boolean }[];
}

export interface UpdateDiarioModeloDto {
  nome?: string;
  ativo?: boolean;
  itens?: { titulo: string; tipo: string; ordem: number; obrigatorio: boolean }[];
}

@Injectable({ providedIn: 'root' })
export class DiarioModelosService {
  private api = inject(ApiService);

  listByEscola(escolaId: string) {
    return this.api.get<DiarioModelo[]>(`/diario-modelos?escola_id=${escolaId}`);
  }

  getById(id: string) {
    return this.api.get<DiarioModelo>(`/diario-modelos/${id}`);
  }

  create(dto: CreateDiarioModeloDto) {
    return this.api.post<DiarioModelo>('/diario-modelos', dto);
  }

  update(id: string, dto: UpdateDiarioModeloDto) {
    return this.api.patch<DiarioModelo>(`/diario-modelos/${id}`, dto);
  }

  delete(id: string) {
    return this.api.delete<void>(`/diario-modelos/${id}`);
  }

  addItem(modeloId: string, item: { titulo: string; tipo: string; ordem: number; obrigatorio: boolean }) {
    return this.api.post<DiarioModeloItem>(`/diario-modelos/${modeloId}/itens`, item);
  }
}
