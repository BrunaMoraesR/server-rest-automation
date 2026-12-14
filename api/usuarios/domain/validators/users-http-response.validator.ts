import type { ApiJsonValue } from '../../../shared/domain/types/api-json-value.type';
import { ApiResponseContractError } from '../../../shared/domain/errors/api-response-contract.error';
import type {
  CreateUsuarioHttpResponse,
  DeleteUsuarioHttpResponse,
  GetUsuarioByIdHttpResponse,
  ListUsuariosHttpResponse,
  UpdateUsuarioHttpResponse,
} from '../interfaces/users-http-responses.interface';
import {
  isApiPayloadTooLargeErrorResponse,
  isApiRateLimitErrorResponse,
  isApiUnsupportedMediaTypeErrorResponse,
  isUsuarioCannotDeleteWithCartErrorResponse,
  isUsuarioEmailAlreadyUsedErrorResponse,
  isUsuarioNotFoundErrorResponse,
  isUsuariosFilterValidationErrorResponse,
} from './user-error-response.validator';
import {
  isUsuarioCreatedResponse,
  isUsuarioMessageResponse,
} from './user-write.validator';
import { isUsuario } from './user.validator';
import { isUsuariosListResponse } from './users-list.validator';

export function parseListUsuariosHttpResponse(
  status: number,
  data: ApiJsonValue,
): ListUsuariosHttpResponse {
  if (status === 200 && isUsuariosListResponse(data)) {
    return { status, data };
  }
  if (status === 400 && isUsuariosFilterValidationErrorResponse(data)) {
    return { status, data };
  }
  if (status === 429 && isApiRateLimitErrorResponse(data)) {
    return { status, data };
  }
  throw createInvalidResponseError('GET /usuarios', status, data);
}

export function parseCreateUsuarioHttpResponse(
  status: number,
  data: ApiJsonValue,
): CreateUsuarioHttpResponse {
  if (status === 201 && isUsuarioCreatedResponse(data)) {
    return { status, data };
  }
  if (status === 400 && isUsuarioEmailAlreadyUsedErrorResponse(data)) {
    return { status, data };
  }
  if (status === 413 && isApiPayloadTooLargeErrorResponse(data)) {
    return { status, data };
  }
  if (status === 415 && isApiUnsupportedMediaTypeErrorResponse(data)) {
    return { status, data };
  }
  if (status === 429 && isApiRateLimitErrorResponse(data)) {
    return { status, data };
  }
  throw createInvalidResponseError('POST /usuarios', status, data);
}

export function parseGetUsuarioByIdHttpResponse(
  status: number,
  data: ApiJsonValue,
): GetUsuarioByIdHttpResponse {
  if (status === 200 && isUsuario(data)) {
    return { status, data };
  }
  if (status === 400 && isUsuarioNotFoundErrorResponse(data)) {
    return { status, data };
  }
  if (status === 429 && isApiRateLimitErrorResponse(data)) {
    return { status, data };
  }
  throw createInvalidResponseError('GET /usuarios/{_id}', status, data);
}

export function parseUpdateUsuarioHttpResponse(
  status: number,
  data: ApiJsonValue,
): UpdateUsuarioHttpResponse {
  if (status === 200 && isUsuarioMessageResponse(data)) {
    return { status, data };
  }
  if (status === 201 && isUsuarioCreatedResponse(data)) {
    return { status, data };
  }
  if (status === 400 && isUsuarioEmailAlreadyUsedErrorResponse(data)) {
    return { status, data };
  }
  if (status === 413 && isApiPayloadTooLargeErrorResponse(data)) {
    return { status, data };
  }
  if (status === 415 && isApiUnsupportedMediaTypeErrorResponse(data)) {
    return { status, data };
  }
  if (status === 429 && isApiRateLimitErrorResponse(data)) {
    return { status, data };
  }
  throw createInvalidResponseError('PUT /usuarios/{_id}', status, data);
}

export function parseDeleteUsuarioHttpResponse(
  status: number,
  data: ApiJsonValue,
): DeleteUsuarioHttpResponse {
  if (status === 200 && isUsuarioMessageResponse(data)) {
    return { status, data };
  }
  if (status === 400 && isUsuarioNotFoundErrorResponse(data)) {
    return { status, data };
  }
  if (status === 400 && isUsuarioCannotDeleteWithCartErrorResponse(data)) {
    return { status, data };
  }
  if (status === 429 && isApiRateLimitErrorResponse(data)) {
    return { status, data };
  }
  throw createInvalidResponseError('DELETE /usuarios/{_id}', status, data);
}

function createInvalidResponseError(
  operation: string,
  status: number,
  data: ApiJsonValue,
): ApiResponseContractError<ApiJsonValue> {
  return new ApiResponseContractError(operation, status, data);
}
