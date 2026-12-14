import type { HttpResponse } from '../../../shared/domain/interfaces/http-response.interface';
import type { UsuarioCreatedResponse } from './user-created-response.interface';
import type { UsuarioMessageResponse } from './user-message-response.interface';
import type { Usuario } from './user.interface';
import type {
  CreateUsuarioFailureResponse,
  DeleteUsuarioFailureResponse,
  GetUsuarioByIdFailureResponse,
  ListUsuariosFailureResponse,
  UpdateUsuarioFailureResponse,
} from './users-error-responses.interface';
import type { UsuariosListResponse } from './users-list-response.interface';

export type ListUsuariosHttpResponse =
  | HttpResponse<200, UsuariosListResponse>
  | ListUsuariosFailureResponse;

export type CreateUsuarioHttpResponse =
  | HttpResponse<201, UsuarioCreatedResponse>
  | CreateUsuarioFailureResponse;

export type GetUsuarioByIdHttpResponse =
  | HttpResponse<200, Usuario>
  | GetUsuarioByIdFailureResponse;

export type UpdateUsuarioHttpResponse =
  | HttpResponse<200, UsuarioMessageResponse>
  | HttpResponse<201, UsuarioCreatedResponse>
  | UpdateUsuarioFailureResponse;

export type DeleteUsuarioHttpResponse =
  | HttpResponse<200, UsuarioMessageResponse>
  | DeleteUsuarioFailureResponse;
