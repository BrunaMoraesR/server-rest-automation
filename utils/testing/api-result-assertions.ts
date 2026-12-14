import { expect } from '@playwright/test';

import type { ApiJsonValue } from '../../api/shared/domain/types/api-json-value.type';

export type ApiResult<
  TSuccess extends ApiJsonValue = ApiJsonValue,
  TFailure extends ApiJsonValue = ApiJsonValue,
> =
  | {
      success: true;
      status: number;
      data: TSuccess;
    }
  | {
      success: false;
      status: number;
      data: TFailure;
    };

function getDefaultFailureMessage<TResult extends ApiResult>(
  result: TResult,
  expectedStatus: number,
  expectedSuccess: boolean,
): string {
  if (result.status !== expectedStatus) {
    return `Esperava status ${expectedStatus}, recebeu ${result.status}.`;
  }

  const expectedOutcome = expectedSuccess ? 'sucesso' : 'falha';
  const actualOutcome = result.success ? 'sucesso' : 'falha';
  return `Esperava resultado de ${expectedOutcome} com status ${expectedStatus}, recebeu ${actualOutcome}.`;
}

export function expectApiSuccess<TResult extends ApiResult>(
  result: TResult,
  expectedStatus: number,
  failureMessage = getDefaultFailureMessage(result, expectedStatus, true),
): Extract<TResult, { success: true }>['data'] {
  expect(result.status, failureMessage).toBe(expectedStatus);

  if (!result.success) {
    throw new Error(failureMessage);
  }

  return result.data;
}

export function expectApiFailure<TResult extends ApiResult>(
  result: TResult,
  expectedStatus: number,
  failureMessage = getDefaultFailureMessage(result, expectedStatus, false),
): Extract<TResult, { success: false }>['data'] {
  expect(result.status, failureMessage).toBe(expectedStatus);

  if (result.success) {
    throw new Error(failureMessage);
  }

  return result.data;
}
