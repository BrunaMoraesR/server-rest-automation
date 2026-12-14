import axios, { type AxiosInstance } from 'axios';

function getBaseUrl(): string {
  const baseURL = process.env.SERVEREST_BASE_URL?.trim();

  if (!baseURL) {
    throw new Error(
      'SERVEREST_BASE_URL nao definida. Configure a variavel no .env ou no ambiente de execucao.',
    );
  }

  let parsedBaseURL: URL;
  try {
    parsedBaseURL = new URL(baseURL);
  } catch {
    throw new Error('SERVEREST_BASE_URL deve ser uma URL absoluta valida.');
  }

  if (parsedBaseURL.protocol !== 'http:' && parsedBaseURL.protocol !== 'https:') {
    throw new Error('SERVEREST_BASE_URL deve usar o protocolo HTTP ou HTTPS.');
  }

  return baseURL;
}

export function createAxiosClient(): AxiosInstance {
  return axios.create({
    baseURL: getBaseUrl(),
    timeout: 15_000,
    validateStatus: (status) => status < 500,
  });
}
