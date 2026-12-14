import type { ApiJsonObject, ApiJsonValue } from '../types/api-json-value.type';

export function isApiJsonObject<TValue extends ApiJsonValue>(
  value: TValue,
): value is TValue & ApiJsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isApiJsonArray<TValue extends ApiJsonValue>(
  value: TValue,
): value is TValue & ApiJsonValue[] {
  return Array.isArray(value);
}
