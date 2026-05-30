import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface Coordenadora {
  id: string;
  nome: string;
  email?: string;
}

export interface CreateCoordenadoraDto {
  escola_id: string;
  nome: string;
  email: string;
  cpf: string;
  telefone: string;
}

@Injectable({ providedIn: 'root' })
export class CoordenadoresService {
  private api = inject(ApiService);

  listByEscola(escolaId: string) {
    return this.api.get<Coordenadora[]>(`/coordenadoras?escola_id=${escolaId}`);
  }

  create(dto: CreateCoordenadoraDto) {
    return this.api.post<Coordenadora>('/coordenadoras', dto);
  }
}
