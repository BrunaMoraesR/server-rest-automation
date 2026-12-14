import type { UsuarioCreatedResponse } from '../interfaces/user-created-response.interface';
import type { UsuarioMessageResponse } from '../interfaces/user-message-response.interface';
import type { ApiJsonValue } from '../../../shared/domain/types/api-json-value.type';
import { isRecord } from './user.validator';

export function isUsuarioCreatedResponse(
  value: ApiJsonValue,
): value is UsuarioCreatedResponse {
  return (
    isRecord(value) &&
    typeof value['message'] === 'string' &&
    typeof value['_id'] === 'string'
  );
}

export function isUsuarioMessageResponse(
  value: ApiJsonValue,
): value is UsuarioMessageResponse {
  return isRecord(value) && typeof value['message'] === 'string';
}
