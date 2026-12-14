import type { UsuariosOperationResult } from './interfaces/users-operation-result.interface';
import type { HttpResponse } from '../../shared/domain/interfaces/http-response.interface';
import type { UsuarioCreatedResponse } from '../domain/interfaces/user-created-response.interface';
import type { UsuarioWriteData } from '../domain/interfaces/user-write-data.interface';
import type { CreateUsuarioFailureResponse } from '../domain/interfaces/users-error-responses.interface';
import type { UsuariosRepository } from '../domain/ports/users.repository';
import { isUsuarioCreatedResponse } from '../domain/validators/user-write.validator';
import { parseResponse } from '../../../utils/http/parse-response';

export class CreateUsuario {
  constructor(private readonly repository: UsuariosRepository) {}

  async execute(
    usuario: UsuarioWriteData,
  ): Promise<
    UsuariosOperationResult<
      HttpResponse<201, UsuarioCreatedResponse>,
      CreateUsuarioFailureResponse
    >
  > {
    const response = await this.repository.create(usuario);

    if (response.status !== 201) {
      return {
        success: false,
        ...response,
      };
    }

    return {
      success: true,
      status: response.status,
      data: parseResponse(
        response.data,
        isUsuarioCreatedResponse,
        'POST /usuarios retornou um payload invalido.',
      ),
    };
  }
}
