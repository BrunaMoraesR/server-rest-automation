import { expect, test } from '@playwright/test';

import type { ListUsuariosResult } from '../../api/usuarios/application/interfaces/list-users-result.interface';
import {
  expectApiFailure,
  expectApiSuccess,
} from '../../utils/testing/api-result-assertions';

test.describe('API result assertions', () => {
  test('returns typed data for a successful result', () => {
    const result: ListUsuariosResult = {
      success: true,
      status: 200,
      data: { quantidade: 0, usuarios: [] },
    };

    expect(expectApiSuccess(result, 200)).toEqual(result.data);
  });

  test('returns error data for a failed result with the expected status', () => {
    const errorBody = { email: 'email inválido' };
    const result: ListUsuariosResult = {
      success: false,
      status: 400,
      data: errorBody,
    };

    expect(expectApiFailure(result, 400)).toEqual(errorBody);
  });

  test('preserves a custom diagnostic when the result status is unexpected', () => {
    const result: ListUsuariosResult = {
      success: false,
      status: 400,
      data: { email: 'email inválido' },
    };
    const diagnostic = 'POST /usuarios: response status mismatch';

    expect(() => expectApiSuccess(result, 201, diagnostic)).toThrow(diagnostic);
  });
});
