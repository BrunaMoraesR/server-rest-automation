import type { UsuarioWriteData } from '../interfaces/user-write-data.interface';
import type {
  CreateUsuarioHttpResponse,
  DeleteUsuarioHttpResponse,
  GetUsuarioByIdHttpResponse,
  ListUsuariosHttpResponse,
  UpdateUsuarioHttpResponse,
} from '../interfaces/users-http-responses.interface';
import type { UsuariosQuery } from '../interfaces/users-filters.interface';

export interface UsuariosRepository {
  list(query: UsuariosQuery): Promise<ListUsuariosHttpResponse>;
  create(usuario: UsuarioWriteData): Promise<CreateUsuarioHttpResponse>;
  getById(id: string): Promise<GetUsuarioByIdHttpResponse>;
  update(id: string, usuario: UsuarioWriteData): Promise<UpdateUsuarioHttpResponse>;
  delete(id: string): Promise<DeleteUsuarioHttpResponse>;
}
