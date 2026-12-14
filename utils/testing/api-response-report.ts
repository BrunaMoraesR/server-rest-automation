import { isDeepStrictEqual } from 'node:util';
import { test } from '@playwright/test';
import type { TestInfo } from '@playwright/test';

import type {
  ApiJsonObject,
  ApiJsonValue,
} from '../../api/shared/domain/types/api-json-value.type';
import { ApiResponseContractError } from '../../api/shared/domain/errors/api-response-contract.error';

export type ApiResponseSnapshot<
  TBody extends ApiJsonValue = ApiJsonValue,
> = ApiJsonObject & {
  status: number | null;
  body: TBody;
};

export interface ApiOperationResponse<TData extends ApiJsonValue = ApiJsonValue> {
  status: number;
  data: TData;
}

type ApiResponseValidator<
  TResponse extends ApiOperationResponse,
  TResult,
> = (response: TResponse, failureMessage: string) => TResult;

const passwordKeyPattern = /^password$/i;

function isRecord<TValue extends ApiJsonValue>(
  value: TValue,
): value is TValue & ApiJsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function redactSensitiveValues<TValue extends ApiJsonValue>(
  value: TValue,
  key?: string,
): ApiJsonValue {
  if (key && passwordKeyPattern.test(key)) {
    return '[REDACTED]';
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveValues(item));
  }

  if (isRecord(value)) {
    const redacted: ApiJsonObject = {};
    for (const [entryKey, entryValue] of Object.entries(value)) {
      redacted[entryKey] = redactSensitiveValues(entryValue, entryKey);
    }
    return redacted;
  }

  return value;
}

function getPropertyPath(path: string, key: string): string {
  return /^[A-Za-z_$][\w$]*$/.test(key)
    ? `${path}.${key}`
    : `${path}[${JSON.stringify(key)}]`;
}

export function getApiResponseDifferencePaths<
  TExpected extends ApiJsonValue,
  TActual extends ApiJsonValue,
>(
  expected: TExpected,
  actual: TActual,
  path = '$',
): string[] {
  if (Array.isArray(expected) || Array.isArray(actual)) {
    if (!Array.isArray(expected) || !Array.isArray(actual)) {
      return [path];
    }

    const differences: string[] = [];
    if (expected.length !== actual.length) {
      differences.push(`${path}.length`);
    }

    const sharedLength = Math.min(expected.length, actual.length);
    for (let index = 0; index < sharedLength; index += 1) {
      const expectedValue = expected[index];
      const actualValue = actual[index];
      const itemPath = `${path}[${index}]`;

      if (expectedValue === undefined || actualValue === undefined) {
        differences.push(itemPath);
      } else {
        differences.push(
          ...getApiResponseDifferencePaths(
            expectedValue,
            actualValue,
            itemPath,
          ),
        );
      }
    }

    return differences;
  }

  if (isRecord(expected) || isRecord(actual)) {
    if (!isRecord(expected) || !isRecord(actual)) {
      return [path];
    }

    const keys = new Set([...Object.keys(expected), ...Object.keys(actual)]);
    const differences: string[] = [];

    for (const key of [...keys].sort()) {
      const propertyPath = getPropertyPath(path, key);
      const expectedHasKey = Object.prototype.hasOwnProperty.call(expected, key);
      const actualHasKey = Object.prototype.hasOwnProperty.call(actual, key);

      if (!expectedHasKey || !actualHasKey) {
        differences.push(propertyPath);
        continue;
      }

      const expectedValue = expected[key];
      const actualValue = actual[key];
      if (expectedValue === undefined || actualValue === undefined) {
        differences.push(propertyPath);
      } else {
        differences.push(
          ...getApiResponseDifferencePaths(
            expectedValue,
            actualValue,
            propertyPath,
          ),
        );
      }
    }

    return differences;
  }

  return isDeepStrictEqual(expected, actual) ? [] : [path];
}

function stringifyForReport<TValue extends ApiJsonValue>(value: TValue): string {
  return JSON.stringify(redactSensitiveValues(value), null, 2) ?? String(value);
}

export async function attachApiResponseEvidence<
  TExpected extends ApiJsonValue,
  TActual extends ApiJsonValue,
>(
  testInfo: TestInfo,
  stepName: string,
  expected: ApiResponseSnapshot<TExpected>,
  actual: ApiResponseSnapshot<TActual>,
): Promise<void> {
  await testInfo.attach(`api-response-${stepName}.json`, {
    body: JSON.stringify(
      {
        expected: redactSensitiveValues(expected),
        actual: redactSensitiveValues(actual),
      },
      null,
      2,
    ),
    contentType: 'application/json',
  });
}

export function runApiRequestStep<
  TResponse extends ApiOperationResponse,
>(
  testInfo: TestInfo,
  stepName: string,
  expected: ApiResponseSnapshot,
  request: () => Promise<TResponse>,
): Promise<TResponse>;
export function runApiRequestStep<
  TResponse extends ApiOperationResponse,
  TResult,
>(
  testInfo: TestInfo,
  stepName: string,
  expected: ApiResponseSnapshot,
  request: () => Promise<TResponse>,
  validate: ApiResponseValidator<TResponse, TResult>,
): Promise<TResult>;
export async function runApiRequestStep<
  TResponse extends ApiOperationResponse,
  TResult,
>(
  testInfo: TestInfo,
  stepName: string,
  expected: ApiResponseSnapshot,
  request: () => Promise<TResponse>,
  validate?: ApiResponseValidator<TResponse, TResult>,
): Promise<TResponse | TResult> {
  return test.step(stepName, async () => {
    let response: TResponse;

    try {
      response = await request();
    } catch (requestError) {
      const actual: ApiResponseSnapshot =
        requestError instanceof ApiResponseContractError
          ? {
              status: requestError.status,
              body: requestError.data,
            }
          : {
              status: null,
              body: {
                errorType:
                  requestError instanceof Error
                    ? requestError.name
                    : 'NonErrorThrown',
                message: 'A chamada não retornou uma resposta HTTP.',
              },
            };

      try {
        await attachApiResponseEvidence(
          testInfo,
          stepName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          expected,
          actual,
        );
      } catch (attachmentError) {
        throw new AggregateError(
          [requestError, attachmentError],
          'A chamada API e a anexação do report falharam.',
          { cause: attachmentError },
        );
      }

      if (requestError instanceof ApiResponseContractError) {
        throw new AggregateError(
          [requestError],
          formatApiResponseDifference(stepName, expected, actual),
          { cause: requestError },
        );
      }

      throw requestError;
    }

    const actual: ApiResponseSnapshot<TResponse['data']> = {
      status: response.status,
      body: response.data,
    };

    await attachApiResponseEvidence(
      testInfo,
      stepName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      expected,
      actual,
    );

    if (validate) {
      return validate(
        response,
        formatApiResponseDifference(stepName, expected, actual),
      );
    }

    return response;
  });
}

export function formatApiResponseDifference<
  TExpected extends ApiJsonValue,
  TActual extends ApiJsonValue,
>(
  stepName: string,
  expected: TExpected,
  actual: TActual,
): string {
  const differencePaths = getApiResponseDifferencePaths(expected, actual);

  return [
    `${stepName}: a resposta atual difere da esperada.`,
    `Campos divergentes: ${differencePaths.join(', ') || 'não identificados'}.`,
    `Esperado:\n${stringifyForReport(expected)}`,
    `Atual:\n${stringifyForReport(actual)}`,
  ].join('\n\n');
}
