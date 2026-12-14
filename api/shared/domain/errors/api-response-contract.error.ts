import type { ApiJsonValue } from '../types/api-json-value.type';

export class ApiResponseContractError<
  TData extends ApiJsonValue,
> extends Error {
  constructor(
    readonly operation: string,
    readonly status: number,
    readonly data: TData,
  ) {
    super(
      `Resposta incompatível com o contrato Swagger para ${operation} (HTTP ${status}).`,
    );
    this.name = 'ApiResponseContractError';
  }
}
