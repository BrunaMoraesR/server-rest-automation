import { expect, test } from '@playwright/test';

import type { ApiJsonValue } from '../../api/shared/domain/types/api-json-value.type';
import { ApiResponseContractError } from '../../api/shared/domain/errors/api-response-contract.error';
import {
  parseCreateUsuarioHttpResponse,
  parseGetUsuarioByIdHttpResponse,
  parseListUsuariosHttpResponse,
  parseUpdateUsuarioHttpResponse,
} from '../../api/usuarios/domain/validators/users-http-response.validator';

const usuario = {
  _id: 'abc1234567890def',
  nome: 'Test User',
  email: 'test@example.com',
  password: 'password',
  administrador: 'false',
} satisfies ApiJsonValue;

function captureResponseContractError(
  action: () => void,
): ApiResponseContractError<ApiJsonValue> {
  try {
    action();
  } catch (error) {
    if (error instanceof ApiResponseContractError) {
      return error;
    }
    throw error;
  }

  throw new Error('Era esperado um erro de contrato da resposta.');
}

test.describe('User HTTP response contracts', () => {
  test('accepts a documented list response and preserves its status', () => {
    expect(
      parseListUsuariosHttpResponse(200, {
        quantidade: 1,
        usuarios: [usuario],
      }),
    ).toEqual({
      status: 200,
      data: { quantidade: 1, usuarios: [usuario] },
    });
  });

  test('accepts documented create, get-by-id, and update responses', () => {
    expect(
      parseCreateUsuarioHttpResponse(201, {
        message: 'Cadastro realizado com sucesso',
        _id: 'abc1234567890def',
      }).status,
    ).toBe(201);
    expect(parseGetUsuarioByIdHttpResponse(200, usuario).status).toBe(200);
    expect(
      parseUpdateUsuarioHttpResponse(200, {
        message: 'Registro alterado com sucesso',
      }).status,
    ).toBe(200);
  });

  test('rejects undocumented statuses and malformed response bodies', () => {
    expect(() =>
      parseCreateUsuarioHttpResponse(202, {
        message: 'Cadastro realizado com sucesso',
        _id: 'abc1234567890def',
      }),
    ).toThrow('incompatível com o contrato Swagger');

    expect(() =>
      parseListUsuariosHttpResponse(200, {
        quantidade: '1',
        usuarios: [usuario],
      }),
    ).toThrow('incompatível com o contrato Swagger');

    expect(() =>
      parseGetUsuarioByIdHttpResponse(200, {
        ...usuario,
        administrador: 'yes',
      }),
    ).toThrow('incompatível com o contrato Swagger');
  });

  test('retains the received status and body when the response is incompatible', () => {
    const contractError = captureResponseContractError(() => {
      parseCreateUsuarioHttpResponse(202, {
        message: 'Unexpected response',
      });
    });

    expect(contractError.status).toBe(202);
    expect(contractError.data).toEqual({ message: 'Unexpected response' });
  });
});
