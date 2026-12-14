import type { ListUsuariosResult } from './interfaces/list-users-result.interface';
import type { UsuariosQuery } from '../domain/interfaces/users-filters.interface';
import type { UsuariosRepository } from '../domain/ports/users.repository';
import { isUsuariosListResponse } from '../domain/validators/users-list.validator';
import { parseResponse } from '../../../utils/http/parse-response';

export class ListUsuarios {
  constructor(private readonly repository: UsuariosRepository) {}

  async execute(query: UsuariosQuery = {}): Promise<ListUsuariosResult> {
    const response = await this.repository.list(query);

    if (response.status !== 200) {
      return {
        success: false,
        ...response,
      };
    }

    return {
      success: true,
      status: 200,
      data: parseResponse(
        response.data,
        isUsuariosListResponse,
        'GET /usuarios retornou um payload invalido.',
      ),
    };
  }
}
