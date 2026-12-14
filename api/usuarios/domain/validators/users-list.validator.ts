import type { UsuariosListResponse } from '../interfaces/users-list-response.interface';
import type { ApiJsonValue } from '../../../shared/domain/types/api-json-value.type';
import { isRecord, isUsuario } from './user.validator';

export function isUsuariosListResponse(
  value: ApiJsonValue,
): value is UsuariosListResponse {
  if (!isRecord(value)) {
    return false;
  }

  const quantidade = value['quantidade'];
  const usuarios = value['usuarios'];

  return (
    typeof quantidade === 'number' &&
    Number.isInteger(quantidade) &&
    Array.isArray(usuarios) &&
    usuarios.every(isUsuario)
  );
}
