import type { ApiOperationResult } from '../../../shared/application/interfaces/api-operation-result.interface';
import type { ApiJsonValue } from '../../../shared/domain/types/api-json-value.type';
import type { HttpResponse } from '../../../shared/domain/interfaces/http-response.interface';

export type UsuariosOperationResult<
  TSuccessResponse extends HttpResponse<number, ApiJsonValue>,
  TFailureResponse extends HttpResponse<number, ApiJsonValue>,
> = ApiOperationResult<TSuccessResponse, TFailureResponse>;
