import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

import { CreateUsuario } from '../../api/usuarios/application/create-user';
import { DeleteUsuario } from '../../api/usuarios/application/delete-user';
import { GetUsuarioById } from '../../api/usuarios/application/get-user-by-id';
import { UpdateUsuario } from '../../api/usuarios/application/update-user';
import type { UsuarioWriteData } from '../../api/usuarios/domain/interfaces/user-write-data.interface';
import { AxiosUsuariosRepository } from '../../api/usuarios/infrastructure/http/axios-users.repository';
import { createAxiosClient } from '../../api/shared/infrastructure/http/axios-client';
import {
  expectApiFailure,
  expectApiSuccess,
  type ApiResult,
} from '../../utils/testing/api-result-assertions';
import {
  getApiResponseDifferencePaths,
  runApiRequestStep,
  type ApiResponseSnapshot,
} from '../../utils/testing/api-response-report';

const createdMessage = 'Cadastro realizado com sucesso';
const updatedMessage = 'Registro alterado com sucesso';
const deletedMessage = 'Registro excluído com sucesso';
const notFoundMessage = 'Usuário não encontrado';
const userIdPattern = /^[a-zA-Z0-9]{16}$/;

function getCreatedUsuarioId(
  result: ApiResult<{ _id: string }>,
): string | undefined {
  return result.success ? result.data._id : undefined;
}

async function runCleanup(
  testInfo: ReturnType<typeof test.info>,
  deleteUsuario: DeleteUsuario,
  usuarioId: string,
  expectedMessage: string,
): Promise<void> {
  const expected: ApiResponseSnapshot = {
    status: 200,
    body: { message: expectedMessage },
  };

  await runApiRequestStep(
    testInfo,
    'DELETE /usuarios/{_id} during cleanup',
    expected,
    () => deleteUsuario.execute(usuarioId),
    (result, failureMessage) => {
      const response = expectApiSuccess(result, 200, failureMessage);
      expect(response.message, failureMessage).toBe(expectedMessage);
    },
  );
}

async function runUsuarioLifecycle(
  testInfo: ReturnType<typeof test.info>,
): Promise<void> {
  const repository = new AxiosUsuariosRepository(createAxiosClient());
  const createUsuario = new CreateUsuario(repository);
  const getUsuarioById = new GetUsuarioById(repository);
  const updateUsuario = new UpdateUsuario(repository);
  const deleteUsuario = new DeleteUsuario(repository);

  const runId = `${Date.now()}-${randomUUID()}`;
  const usuario: UsuarioWriteData = {
    nome: `e2e-${runId}`,
    email: `e2e-${runId}@example.com`,
    password: 'e2e-test-password',
    administrador: 'false',
  };
  const usuarioAtualizado: UsuarioWriteData = {
    ...usuario,
    nome: `${usuario.nome}-atualizado`,
  };

  let usuarioId: string | undefined;
  let exclusaoConfirmada = false;
  let exclusaoRetornouSucesso = false;

  try {
    const createExpected: ApiResponseSnapshot = {
      status: 201,
      body: {
        message: createdMessage,
        _id: '<16 caracteres alfanuméricos>',
      },
    };
    const cadastro = await runApiRequestStep(
      testInfo,
      'POST /usuarios - create user',
      createExpected,
      () => createUsuario.execute(usuario),
      (result, failureMessage) => {
        usuarioId = getCreatedUsuarioId(result);
        const response = expectApiSuccess(result, 201, failureMessage);
        expect(response.message, failureMessage).toBe(createdMessage);
        expect(response._id, failureMessage).toMatch(userIdPattern);
        return response;
      },
    );

    const id = cadastro._id;
    const usuarioCriadoEsperado = { ...usuario, _id: id };
    const getCreatedExpected: ApiResponseSnapshot = {
      status: 200,
      body: usuarioCriadoEsperado,
    };

    await runApiRequestStep(
      testInfo,
      'GET /usuarios/{_id} after POST - confirm creation',
      getCreatedExpected,
      () => getUsuarioById.execute(id),
      (result, failureMessage) => {
        const body = expectApiSuccess(result, 200, failureMessage);
        expect(
          getApiResponseDifferencePaths(getCreatedExpected, {
            status: result.status,
            body,
          }),
          failureMessage,
        ).toEqual([]);
      },
    );

    const updateExpected: ApiResponseSnapshot = {
      status: 200,
      body: { message: updatedMessage },
    };
    await runApiRequestStep(
      testInfo,
      'PUT /usuarios/{_id} - update user',
      updateExpected,
      () => updateUsuario.execute(id, usuarioAtualizado),
      (result, failureMessage) => {
        const body = expectApiSuccess(result, 200, failureMessage);
        expect(
          getApiResponseDifferencePaths(updateExpected, {
            status: result.status,
            body,
          }),
          failureMessage,
        ).toEqual([]);
      },
    );

    const getUpdatedExpected: ApiResponseSnapshot = {
      status: 200,
      body: { ...usuarioAtualizado, _id: id },
    };
    await runApiRequestStep(
      testInfo,
      'GET /usuarios/{_id} after PUT - confirm update',
      getUpdatedExpected,
      () => getUsuarioById.execute(id),
      (result, failureMessage) => {
        const body = expectApiSuccess(result, 200, failureMessage);
        expect(
          getApiResponseDifferencePaths(getUpdatedExpected, {
            status: result.status,
            body,
          }),
          failureMessage,
        ).toEqual([]);
      },
    );

    const deleteExpected: ApiResponseSnapshot = {
      status: 200,
      body: { message: deletedMessage },
    };
    await runApiRequestStep(
      testInfo,
      'DELETE /usuarios/{_id} - delete user',
      deleteExpected,
      () => deleteUsuario.execute(id),
      (result, failureMessage) => {
        const body = expectApiSuccess(result, 200, failureMessage);
        exclusaoRetornouSucesso = true;
        expect(
          getApiResponseDifferencePaths(deleteExpected, {
            status: result.status,
            body,
          }),
          failureMessage,
        ).toEqual([]);
      },
    );

    const getDeletedExpected: ApiResponseSnapshot = {
      status: 400,
      body: { message: notFoundMessage },
    };
    await runApiRequestStep(
      testInfo,
      'GET /usuarios/{_id} after DELETE - confirm deletion',
      getDeletedExpected,
      () => getUsuarioById.execute(id),
      (result, failureMessage) => {
        const body = expectApiFailure(result, 400, failureMessage);
        expect(
          getApiResponseDifferencePaths(getDeletedExpected, {
            status: result.status,
            body,
          }),
          failureMessage,
        ).toEqual([]);
        exclusaoConfirmada = true;
      },
    );
  } catch (error) {
    if (usuarioId && !exclusaoConfirmada) {
      try {
        await runCleanup(
          testInfo,
          deleteUsuario,
          usuarioId,
          exclusaoRetornouSucesso
            ? 'Nenhum registro excluído'
            : deletedMessage,
        );
      } catch (cleanupError) {
        throw new AggregateError(
          [error, cleanupError],
          'A limpeza falhou após uma falha no fluxo.',
          { cause: cleanupError },
        );
      }
    }

    throw error;
  }
}

test.describe('User lifecycle', () => {
  test('confirms persisted creation, retrieval, update, and deletion', async () => {
    await expect(runUsuarioLifecycle(test.info())).resolves.toBeUndefined();
  });
});
