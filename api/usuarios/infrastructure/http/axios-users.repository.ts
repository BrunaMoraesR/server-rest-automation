import type { AxiosInstance } from 'axios';

import type { ApiJsonValue } from '../../../shared/domain/types/api-json-value.type';
import type { UsuarioWriteData } from '../../domain/interfaces/user-write-data.interface';
import type { UsuariosQuery } from '../../domain/interfaces/users-filters.interface';
import type { UsuariosRepository } from '../../domain/ports/users.repository';
import type {
  CreateUsuarioHttpResponse,
  DeleteUsuarioHttpResponse,
  GetUsuarioByIdHttpResponse,
  ListUsuariosHttpResponse,
  UpdateUsuarioHttpResponse,
} from '../../domain/interfaces/users-http-responses.interface';
import { formatQueryParams } from '../../../../utils/http/format-query-params';
import {
  parseCreateUsuarioHttpResponse,
  parseDeleteUsuarioHttpResponse,
  parseGetUsuarioByIdHttpResponse,
  parseListUsuariosHttpResponse,
  parseUpdateUsuarioHttpResponse,
} from '../../domain/validators/users-http-response.validator';

export class AxiosUsuariosRepository implements UsuariosRepository {
  constructor(private readonly axios: AxiosInstance) {}

  async list(query: UsuariosQuery = {}): Promise<ListUsuariosHttpResponse> {
    const response = await this.axios.get<ApiJsonValue>('/usuarios', {
      params: formatQueryParams(query),
      validateStatus: () => true,
    });

    return parseListUsuariosHttpResponse(response.status, response.data);
  }

  async create(
    usuario: UsuarioWriteData,
  ): Promise<CreateUsuarioHttpResponse> {
    const response = await this.axios.post<ApiJsonValue>('/usuarios', usuario, {
      validateStatus: () => true,
    });

    return parseCreateUsuarioHttpResponse(response.status, response.data);
  }

  async getById(id: string): Promise<GetUsuarioByIdHttpResponse> {
    const response = await this.axios.get<ApiJsonValue>(
      `/usuarios/${encodeURIComponent(id)}`,
      { validateStatus: () => true },
    );

    return parseGetUsuarioByIdHttpResponse(response.status, response.data);
  }

  async update(
    id: string,
    usuario: UsuarioWriteData,
  ): Promise<UpdateUsuarioHttpResponse> {
    const response = await this.axios.put<ApiJsonValue>(
      `/usuarios/${encodeURIComponent(id)}`,
      usuario,
      { validateStatus: () => true },
    );

    return parseUpdateUsuarioHttpResponse(response.status, response.data);
  }

  async delete(id: string): Promise<DeleteUsuarioHttpResponse> {
    const response = await this.axios.delete<ApiJsonValue>(
      `/usuarios/${encodeURIComponent(id)}`,
      { validateStatus: () => true },
    );

    return parseDeleteUsuarioHttpResponse(response.status, response.data);
  }
}
