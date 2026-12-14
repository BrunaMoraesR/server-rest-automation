import type { ApiJsonValue } from '../types/api-json-value.type';

export interface HttpResponse<
  TStatus extends number,
  TData extends ApiJsonValue,
> {
  status: TStatus;
  data: TData;
}
