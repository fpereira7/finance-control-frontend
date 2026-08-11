import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorResponse } from '../models/api-error.model';

export function resolveApiErrorMessage(error: HttpErrorResponse, fallback: string): string {
  const apiError = error.error as ApiErrorResponse | string | null;
  if (apiError && typeof apiError === 'object' && apiError.message) {
    return apiError.message;
  }
  if (typeof apiError === 'string' && apiError.trim()) {
    return apiError;
  }
  if (error.status === 0) {
    return 'Não foi possível conectar à API. Verifique se o backend está em execução.';
  }
  return fallback;
}
