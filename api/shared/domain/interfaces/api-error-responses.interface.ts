import type { ApiJsonObject } from '../types/api-json-value.type';

export interface ApiRateLimitErrorResponse extends ApiJsonObject {
  message: string;
}

export interface ApiPayloadTooLargeErrorResponse extends ApiJsonObject {
  message: string;
}

export type ApiUnsupportedMediaTypeErrorResponse =
  | ApiUnsupportedMediaTypeErrorResponseBase
  | (ApiUnsupportedMediaTypeErrorResponseBase & { charset: string })
  | (ApiUnsupportedMediaTypeErrorResponseBase & { encoding: string })
  | (ApiUnsupportedMediaTypeErrorResponseBase & {
      charset: string;
      encoding: string;
    });

interface ApiUnsupportedMediaTypeErrorResponseBase extends ApiJsonObject {
  message: string;
}
