import type { UsuariosOperationResult } from './interfaces/users-operation-result.interface';
import type { HttpResponse } from '../../shared/domain/interfaces/http-response.interface';
import type { Usuario } from '../domain/interfaces/user.interface';
import type { GetUsuarioByIdFailureResponse } from '../domain/interfaces/users-error-responses.interface';
import type { UsuariosRepository } from '../domain/ports/users.repository';
import { isUsuario } from '../domain/validators/user.validator';
import { parseResponse } from '../../../utils/http/parse-response';

export class GetUsuarioById {
  constructor(private readonly repository: UsuariosRepository) {}

  async execute(
    id: string,
  ): Promise<
    UsuariosOperationResult<
      HttpResponse<200, Usuario>,
      GetUsuarioByIdFailureResponse
    >
  > {
    const response = await this.repository.getById(id);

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
        isUsuario,
        'GET /usuarios/{_id} retornou um payload invalido.',
      ),
    };
  }
}
