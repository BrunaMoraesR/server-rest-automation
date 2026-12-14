import type {
  ApiPayloadTooLargeErrorResponse,
  ApiRateLimitErrorResponse,
  ApiUnsupportedMediaTypeErrorResponse,
} from '../../../shared/domain/interfaces/api-error-responses.interface';
import type { HttpResponse } from '../../../shared/domain/interfaces/http-response.interface';
import type { ApiJsonObject } from '../../../shared/domain/types/api-json-value.type';
import type { UsuarioCreatedResponse } from './user-created-response.interface';

export interface UsuariosFilterValidationErrorResponse extends ApiJsonObject {
  [field: string]: string;
}

export interface UsuarioNotFoundErrorResponse extends ApiJsonObject {
  message: string;
}

export interface UsuarioEmailAlreadyUsedErrorResponse extends ApiJsonObject {
  message: string;
}

export interface UsuarioCannotDeleteWithCartErrorResponse
  extends ApiJsonObject {
  message: string;
  idCarrinho: string;
}

export type ListUsuariosFailureResponse =
  | HttpResponse<400, UsuariosFilterValidationErrorResponse>
  | HttpResponse<429, ApiRateLimitErrorResponse>;

export type CreateUsuarioFailureResponse =
  | HttpResponse<400, UsuarioEmailAlreadyUsedErrorResponse>
  | HttpResponse<413, ApiPayloadTooLargeErrorResponse>
  | HttpResponse<415, ApiUnsupportedMediaTypeErrorResponse>
  | HttpResponse<429, ApiRateLimitErrorResponse>;

export type GetUsuarioByIdFailureResponse =
  | HttpResponse<400, UsuarioNotFoundErrorResponse>
  | HttpResponse<429, ApiRateLimitErrorResponse>;

export type UpdateUsuarioFailureResponse =
  | HttpResponse<201, UsuarioCreatedResponse>
  | CreateUsuarioFailureResponse;

export type DeleteUsuarioFailureResponse =
  | HttpResponse<400, UsuarioNotFoundErrorResponse>
  | HttpResponse<400, UsuarioCannotDeleteWithCartErrorResponse>
  | HttpResponse<429, ApiRateLimitErrorResponse>;
