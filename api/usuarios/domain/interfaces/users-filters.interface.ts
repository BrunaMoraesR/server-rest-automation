export type UsuariosFilterName =
  | '_id'
  | 'nome'
  | 'email'
  | 'password'
  | 'administrador';

export type UsuariosFilters = Partial<
  Omit<Record<UsuariosFilterName, string>, 'administrador'>
> & {
  administrador?: 'true' | 'false';
};
export type UsuariosQuery = UsuariosFilters | URLSearchParams;
