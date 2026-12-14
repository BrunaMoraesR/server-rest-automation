import type { Usuario } from './user.interface';
import type { ApiJsonObject } from '../../../shared/domain/types/api-json-value.type';

export interface UsuariosListResponse extends ApiJsonObject {
  quantidade: number;
  usuarios: Usuario[];
}
