import type { ApiJsonObject } from '../../../shared/domain/types/api-json-value.type';

export interface UsuarioCreatedResponse extends ApiJsonObject {
  message: string;
  _id: string;
}
