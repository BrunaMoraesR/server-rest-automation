import type { HttpResponse } from '../../../shared/domain/interfaces/http-response.interface';
import type { ListUsuariosFailureResponse } from '../../domain/interfaces/users-error-responses.interface';
import type { UsuariosListResponse } from '../../domain/interfaces/users-list-response.interface';
import type { UsuariosOperationResult } from './users-operation-result.interface';

export type ListUsuariosResult = UsuariosOperationResult<
  HttpResponse<200, UsuariosListResponse>,
  ListUsuariosFailureResponse
>;
