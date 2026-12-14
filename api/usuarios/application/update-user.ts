import type { UsuariosOperationResult } from './interfaces/users-operation-result.interface';
import type { HttpResponse } from '../../shared/domain/interfaces/http-response.interface';
import type { UsuarioMessageResponse } from '../domain/interfaces/user-message-response.interface';
import type { UsuarioWriteData } from '../domain/interfaces/user-write-data.interface';
import type { UpdateUsuarioFailureResponse } from '../domain/interfaces/users-error-responses.interface';
import type { UsuariosRepository } from '../domain/ports/users.repository';
import { isUsuarioMessageResponse } from '../domain/validators/user-write.validator';
import { parseResponse } from '../../../utils/http/parse-response';

export class UpdateUsuario {
  constructor(private readonly repository: UsuariosRepository) {}

  async execute(
    id: string,
    usuario: UsuarioWriteData,
  ): Promise<
    UsuariosOperationResult<
      HttpResponse<200, UsuarioMessageResponse>,
      UpdateUsuarioFailureResponse
    >
  > {
    const response = await this.repository.update(id, usuario);

    if (response.status !== 200) {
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
        isUsuarioMessageResponse,
        'PUT /usuarios/{_id} retornou um payload invalido.',
      ),
    };
  }
}
