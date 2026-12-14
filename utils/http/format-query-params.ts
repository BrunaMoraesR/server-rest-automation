export function formatQueryParams(query: object | URLSearchParams): URLSearchParams {
  const params = new URLSearchParams();

  if (query instanceof URLSearchParams) {
    query.forEach((value, key) => params.append(key, value));
    return params;
  }

  for (const [key, value] of Object.entries(query)) {
    if (typeof value === 'string') {
      params.append(key, value);
    }
  }

  return params;
}
