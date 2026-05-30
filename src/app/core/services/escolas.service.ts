import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface CreateEscolaDto {
  nome: string;
  cnpj: string;
  logo: string;
}

export interface Escola extends CreateEscolaDto {
  id: string;
}

@Injectable({ providedIn: 'root' })
export class EscolasService {
  private api = inject(ApiService);

  list() {
    return this.api.get<Escola[]>('/escolas');
  }

  getById(id: string) {
    return this.api.get<Escola>(`/escolas/${id}`);
  }

  create(dto: CreateEscolaDto) {
    return this.api.post<Escola>('/escolas', dto);
  }
}
