import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

export interface CreateDiarioDto {
  aluno_id: string;
  modelo_id: string;
  data: string;
  respostas: { item_id: string; valor: string; imagem_url?: string }[];
}

@Injectable({ providedIn: 'root' })
export class DiariosService {
  private api = inject(ApiService);

  create(dto: CreateDiarioDto) {
    return this.api.post<{ id: string }>('/diarios', dto);
  }
}
