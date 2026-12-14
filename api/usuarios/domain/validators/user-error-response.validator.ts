import type {
  UsuarioCannotDeleteWithCartErrorResponse,
  UsuarioEmailAlreadyUsedErrorResponse,
  UsuarioNotFoundErrorResponse,
  UsuariosFilterValidationErrorResponse,
} from '../interfaces/users-error-responses.interface';
import type { ApiJsonValue } from '../../../shared/domain/types/api-json-value.type';
import {
  isApiPayloadTooLargeErrorResponse,
  isApiRateLimitErrorResponse,
  isApiUnsupportedMediaTypeErrorResponse,
} from '../../../shared/domain/validators/api-error-response.validator';
import { isRecord } from './user.validator';

export function isUsuariosFilterValidationErrorResponse(
  value: ApiJsonValue,
): value is UsuariosFilterValidationErrorResponse {
  return (
    isRecord(value) &&
    Object.values(value).every((field) => typeof field === 'string')
  );
}

export function isUsuarioNotFoundErrorResponse(
  value: ApiJsonValue,
): value is UsuarioNotFoundErrorResponse {
  return isRecord(value) && typeof value['message'] === 'string';
}

export function isUsuarioEmailAlreadyUsedErrorResponse(
  value: ApiJsonValue,
): value is UsuarioEmailAlreadyUsedErrorResponse {
  return isRecord(value) && typeof value['message'] === 'string';
}

export function isUsuarioCannotDeleteWithCartErrorResponse(
  value: ApiJsonValue,
): value is UsuarioCannotDeleteWithCartErrorResponse {
  return (
    isRecord(value) &&
    typeof value['message'] === 'string' &&
    typeof value['idCarrinho'] === 'string'
  );
}

export {
  isApiPayloadTooLargeErrorResponse,
  isApiRateLimitErrorResponse,
  isApiUnsupportedMediaTypeErrorResponse,
};
