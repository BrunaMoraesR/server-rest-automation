import type { ApiJsonValue } from '../../domain/types/api-json-value.type';
import type { HttpResponse } from '../../domain/interfaces/http-response.interface';

export type ApiOperationResult<
  TSuccessResponse extends HttpResponse<number, ApiJsonValue>,
  TFailureResponse extends HttpResponse<number, ApiJsonValue>,
> =
  | ({ success: true } & TSuccessResponse)
  | ({ success: false } & TFailureResponse);
