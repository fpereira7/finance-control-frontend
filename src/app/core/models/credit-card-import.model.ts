export interface CreditCardImportResponse {
  importBatchId: number;
  fileName: string;
  cardName: string;
  importedAt: string;
  referenceYear: number;
  referenceMonth: number;
  rowsImported: number;
  rowsSkipped: number;
}

export interface CreditCardImportSummary {
  importBatchId: number;
  fileName: string;
  cardName: string;
  importedAt: string;
  referenceYear: number;
  referenceMonth: number;
  rowsImported: number;
  rowsSkipped: number;
  totalAmount: number;
}

export interface CreditCardTransaction {
  id: number;
  transactionDate: string;
  title: string;
  amount: number;
}

export interface CreditCardImportDetail {
  importBatchId: number;
  fileName: string;
  cardName: string;
  importedAt: string;
  referenceYear: number;
  referenceMonth: number;
  rowsImported: number;
  rowsSkipped: number;
  totalAmount: number;
  transactions: CreditCardTransaction[];
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}
