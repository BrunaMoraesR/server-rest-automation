import type { ApiJsonObject } from '../../../shared/domain/types/api-json-value.type';

export type UsuarioAdministrator = 'true' | 'false';

export interface Usuario extends ApiJsonObject {
  nome: string;
  email: string;
  password: string;
  administrador: UsuarioAdministrator;
  _id: string;
}
