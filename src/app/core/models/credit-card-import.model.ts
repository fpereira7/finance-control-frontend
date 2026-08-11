export interface CreditCardImportResponse {
  importBatchId: number;
  fileName: string;
  importedAt: string;
  rowsImported: number;
  rowsSkipped: number;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}
