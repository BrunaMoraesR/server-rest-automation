import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

import { ListUsuarios } from '../../api/usuarios/application/list-users';
import type { ListUsuariosResult } from '../../api/usuarios/application/interfaces/list-users-result.interface';
import type { UsuariosFilters } from '../../api/usuarios/domain/interfaces/users-filters.interface';
import type { UsuariosListResponse } from '../../api/usuarios/domain/interfaces/users-list-response.interface';
import type { UsuarioAdministrator } from '../../api/usuarios/domain/interfaces/user.interface';
import { AxiosUsuariosRepository } from '../../api/usuarios/infrastructure/http/axios-users.repository';
import { createAxiosClient } from '../../api/shared/infrastructure/http/axios-client';
import {
  expectApiFailure,
  expectApiSuccess,
} from '../../utils/testing/api-result-assertions';
import {
  runApiRequestStep,
  type ApiResponseSnapshot,
} from '../../utils/testing/api-response-report';

function createListUsuarios(): ListUsuarios {
  return new ListUsuarios(
    new AxiosUsuariosRepository(createAxiosClient()),
  );
}

const testUserId =
  process.env.SERVEREST_TEST_USER_ID?.trim() || '0uxuPY0cbmQhpEz1';

function getExpectedUserList(testId: string): ApiResponseSnapshot {
  return {
    status: 200,
    body: {
      quantidade: 1,
      usuarios: [
        {
          _id: testId,
          nome: '<string>',
          email: '<email>',
          password: '[REDACTED]',
          administrador: '<true|false>',
        },
      ],
    },
  };
}

const expectedEmptyUserList: ApiResponseSnapshot = {
  status: 200,
  body: { quantidade: 0, usuarios: [] },
};

async function runListStep<TResult>(
  stepName: string,
  query: UsuariosFilters | URLSearchParams,
  expected: ApiResponseSnapshot,
  validate: (result: ListUsuariosResult, failureMessage: string) => TResult,
): Promise<TResult> {
  return runApiRequestStep(
    test.info(),
    stepName,
    expected,
    () => createListUsuarios().execute(query),
    validate,
  );
}

function expectOneUser(
  response: UsuariosListResponse,
  expectedId: string,
  failureMessage: string,
) {
  expect(response.quantidade, failureMessage).toBe(1);
  expect(response.usuarios, failureMessage).toHaveLength(1);

  const user = response.usuarios[0];
  if (!user) {
    throw new Error(failureMessage);
  }

  expect(user._id, failureMessage).toBe(expectedId);
  expect(user).not.toHaveProperty('alteradoEm');
  return user;
}

function expectNoUsers(
  response: UsuariosListResponse,
  failureMessage: string,
): void {
  expect(response, failureMessage).toEqual({ quantidade: 0, usuarios: [] });
}

function getOtherAdministratorRole(
  value: UsuarioAdministrator,
): UsuarioAdministrator {
  return value === 'true' ? 'false' : 'true';
}

test.describe('GET /usuarios', () => {
  test('returns a user by _id and validates the list contract', async () => {
    await runListStep(
      'GET /usuarios? _id - returns a user by identifier',
      { _id: testUserId },
      getExpectedUserList(testUserId),
      (result, failureMessage) => {
        const body = expectApiSuccess(result, 200, failureMessage);
        expect(body.quantidade, failureMessage).toBe(body.usuarios.length);
        expectOneUser(body, testUserId, failureMessage);
        return body;
      },
    );
  });

  // eslint-disable-next-line playwright/expect-expect -- Assertions run in runApiRequestStep validation callbacks.
  test('applies documented filters together with _id', async () => {
    const seedUser = await runListStep(
      'GET /usuarios? _id - retrieves data for combined filter checks',
      { _id: testUserId },
      getExpectedUserList(testUserId),
      (result, failureMessage) => {
        const body = expectApiSuccess(result, 200, failureMessage);
        return expectOneUser(body, testUserId, failureMessage);
      },
    );

    const matchingFilters: UsuariosFilters = {
      _id: seedUser._id,
      nome: seedUser.nome,
      email: seedUser.email,
      password: seedUser.password,
      administrador: seedUser.administrador,
    };
    await runListStep(
      'GET /usuarios - applies all documented filters',
      matchingFilters,
      getExpectedUserList(testUserId),
      (result, failureMessage) => {
        const body = expectApiSuccess(result, 200, failureMessage);
        expectOneUser(body, testUserId, failureMessage);
        return body;
      },
    );

    const differentAdministrator = getOtherAdministratorRole(
      seedUser.administrador,
    );
    const nonMatchingFilters: UsuariosFilters[] = [
      {
        _id: testUserId,
        nome: `missing-${randomUUID()}`,
      },
      {
        _id: testUserId,
        email: `missing-${randomUUID()}@example.com`,
      },
      {
        _id: testUserId,
        password: `missing-${randomUUID()}`,
      },
      {
        _id: testUserId,
        administrador: differentAdministrator,
      },
    ];

    for (const [index, filters] of nonMatchingFilters.entries()) {
      await runListStep(
        `GET /usuarios - filter with no match ${index + 1}`,
        filters,
        expectedEmptyUserList,
        (result, failureMessage) => {
          const body = expectApiSuccess(result, 200, failureMessage);
          expectNoUsers(body, failureMessage);
          return body;
        },
      );
    }
  });

  // eslint-disable-next-line playwright/expect-expect -- Assertions run in runApiRequestStep validation callbacks.
  test('returns an empty list when a valid filter finds no users', async () => {
    const uniqueName = `copilot-${Date.now()}-${randomUUID()}`;
    await runListStep(
      'GET /usuarios - valid filter with no match',
      { nome: uniqueName },
      expectedEmptyUserList,
      (result, failureMessage) => {
        const body = expectApiSuccess(result, 200, failureMessage);
        expectNoUsers(body, failureMessage);
        return body;
      },
    );
  });

  test('rejects an invalid email with the documented validation error', async () => {
    const expected: ApiResponseSnapshot = {
      status: 400,
      body: { email: 'email deve ser um email válido' },
    };

    await runListStep(
      'GET /usuarios - rejects an invalid email',
      { email: 'not-an-email' },
      expected,
      (result, failureMessage) => {
        const body = expectApiFailure(result, 400, failureMessage);
        expect(body, failureMessage).toEqual(expected.body);
        return body;
      },
    );
  });

  test('rejects an administrator value outside the enum', async () => {
    const expected: ApiResponseSnapshot = {
      status: 400,
      body: { administrador: "administrador deve ser 'true' ou 'false'" },
    };

    await runListStep(
      'GET /usuarios - rejects an administrator value outside the enum',
      new URLSearchParams({ administrador: 'invalid' }),
      expected,
      (result, failureMessage) => {
        const body = expectApiFailure(result, 400, failureMessage);
        expect(body, failureMessage).toEqual(expected.body);
        return body;
      },
    );
  });

  test('rejects undocumented query parameters', async () => {
    const query = new URLSearchParams({ inexistente: 'valor' });
    const expected: ApiResponseSnapshot = {
      status: 400,
      body: { inexistente: 'inexistente não é permitido' },
    };

    await runListStep(
      'GET /usuarios - rejects an undocumented parameter',
      query,
      expected,
      (result, failureMessage) => {
        const body = expectApiFailure(result, 400, failureMessage);
        expect(body, failureMessage).toEqual(expected.body);
        return body;
      },
    );
  });

  test('rejects nested objects as text filters', async () => {
    const query = new URLSearchParams({ 'nome[$ne]': 'x' });
    const expected: ApiResponseSnapshot = {
      status: 400,
      body: { nome: 'nome deve ser uma string' },
    };

    await runListStep(
      'GET /usuarios - rejects a nested text filter',
      query,
      expected,
      (result, failureMessage) => {
        const body = expectApiFailure(result, 400, failureMessage);
        expect(body, failureMessage).toEqual(expected.body);
        return body;
      },
    );
  });

  // eslint-disable-next-line playwright/expect-expect -- Assertions run in runApiRequestStep validation callbacks.
  test('treats repeated text parameters as a filter with no matches', async () => {
    const query = new URLSearchParams([
      ['nome', `missing-${randomUUID()}`],
      ['nome', `missing-${randomUUID()}`],
    ]);
    await runListStep(
      'GET /usuarios - repeated parameters have no matches',
      query,
      expectedEmptyUserList,
      (result, failureMessage) => {
        const body = expectApiSuccess(result, 200, failureMessage);
        expectNoUsers(body, failureMessage);
        return body;
      },
    );
  });
});
