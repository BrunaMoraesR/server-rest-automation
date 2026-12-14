import type { ApiJsonValue } from '../../api/shared/domain/types/api-json-value.type';

export function parseResponse<T extends ApiJsonValue>(
  value: ApiJsonValue,
  validator: (candidate: ApiJsonValue) => candidate is T,
  message: string,
): T {
  if (!validator(value)) {
    throw new Error(message);
  }

  return value;
}
