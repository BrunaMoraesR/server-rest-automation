import type { Usuario } from '../interfaces/user.interface';
import type { ApiJsonObject, ApiJsonValue } from '../../../shared/domain/types/api-json-value.type';
import { isApiJsonObject } from '../../../shared/domain/validators/api-json.validator';

export function isRecord(value: ApiJsonValue): value is ApiJsonObject {
  return isApiJsonObject(value);
}

export function isUsuario(value: ApiJsonValue): value is Usuario {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value['nome'] === 'string' &&
    typeof value['email'] === 'string' &&
    typeof value['password'] === 'string' &&
    (value['administrador'] === 'true' || value['administrador'] === 'false') &&
    typeof value['_id'] === 'string'
  );
}
