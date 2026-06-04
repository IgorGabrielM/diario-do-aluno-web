import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';

export interface DiarioResposta {
  id: string;
  item_id: string;
  valor: string;
  imagem_url?: string;
  diario_modelo_itens?: {
    titulo: string;
    tipo: string;
    ordem: number;
  };
}

export interface Diario {
  id: string;
  data: string;
  aluno_id: string;
  modelo_id: string;
  aluno?: { nome: string };
  modelo?: { nome: string };
  diario_respostas?: DiarioResposta[];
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

  listByAluno(alunoId: string, data?: string) {
    const query = data ? `?data=${data}` : '';
    return this.api.get<Diario[]>(`/alunos/${alunoId}/diarios${query}`);
  }

  getById(id: string) {
    return this.api.get<any>(`/diarios/${id}`).pipe(
      map((raw) => ({
        ...raw,
        aluno: raw.alunos,
        modelo: raw.diario_modelos ? { nome: raw.diario_modelos.nome } : undefined,
        diario_respostas: (raw.diario_respostas ?? []).map((r: any) => ({
          ...r,
          diario_modelo_itens: raw.diario_modelos?.diario_modelo_itens?.find(
            (item: any) => item.id === r.item_id
          ),
        })),
      } as Diario))
    );
  }

  create(dto: CreateDiarioDto) {
    return this.api.post<{ id: string }>('/diarios', dto);
  }
}
