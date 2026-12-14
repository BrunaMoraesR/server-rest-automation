import type {
  ApiPayloadTooLargeErrorResponse,
  ApiRateLimitErrorResponse,
  ApiUnsupportedMediaTypeErrorResponse,
} from '../interfaces/api-error-responses.interface';
import type { ApiJsonValue } from '../types/api-json-value.type';
import { isApiJsonObject } from './api-json.validator';

export function isApiRateLimitErrorResponse(
  value: ApiJsonValue,
): value is ApiRateLimitErrorResponse {
  return isApiJsonObject(value) && typeof value['message'] === 'string';
}

export function isApiPayloadTooLargeErrorResponse(
  value: ApiJsonValue,
): value is ApiPayloadTooLargeErrorResponse {
  return isApiJsonObject(value) && typeof value['message'] === 'string';
}

export function isApiUnsupportedMediaTypeErrorResponse(
  value: ApiJsonValue,
): value is ApiUnsupportedMediaTypeErrorResponse {
  return (
    isApiJsonObject(value) &&
    typeof value['message'] === 'string' &&
    (value['charset'] === undefined || typeof value['charset'] === 'string') &&
    (value['encoding'] === undefined || typeof value['encoding'] === 'string')
  );
}
