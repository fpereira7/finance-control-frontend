export type SalaryType = 'CLT' | 'PJ';
export type SalaryStatus = 'RECEIVED' | 'PENDING';

export interface Salary {
  id: number;
  type: SalaryType;
  description: string | null;
  amount: number;
  paymentDate: string;
  status: SalaryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SalaryRequest {
  type: SalaryType;
  description: string | null;
  amount: number;
  paymentDate: string;
  status: SalaryStatus;
}

export interface SalaryFilters {
  type?: SalaryType | '';
  status?: SalaryStatus | '';
  year?: number | null;
  month?: number | null;
}
