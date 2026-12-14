import type { Usuario } from './user.interface';

export type UsuarioWriteData = Omit<Usuario, '_id'>;
