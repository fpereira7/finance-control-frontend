export type SalaryType = 'CLT' | 'PJ' | 'FREELANCE';
export type SalaryStatus = 'RECEIVED' | 'PENDING';

export const SALARY_TYPE_OPTIONS: { value: SalaryType; label: string }[] = [
  { value: 'CLT', label: 'CLT' },
  { value: 'PJ', label: 'PJ' },
  { value: 'FREELANCE', label: 'Freelance' }
];

export function salaryTypeLabel(type: SalaryType): string {
  return SALARY_TYPE_OPTIONS.find((item) => item.value === type)?.label ?? type;
}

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
