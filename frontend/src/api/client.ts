import axios from 'axios'

export type User = {
  id: string
  name: string
  email: string
  createdAt: string
}

export type AuthResponse = {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: User
}

export type ApiError = {
  message?: string
  details?: Record<string, string>
}

export type TransactionType = 'INCOME' | 'EXPENSE'

export type Transaction = {
  id: string
  type: TransactionType
  amount: number
  category: string
  description: string
  date: string
  createdAt: string
  updatedAt: string
}

export type TransactionInput = Pick<Transaction, 'type' | 'amount' | 'category' | 'description' | 'date'>
export type CsvPreviewRow = TransactionInput & {
  rowNumber: number
  valid: boolean
  error: string | null
}

export type CsvPreview = {
  fileName: string
  totalRows: number
  validRows: number
  invalidRows: number
  rows: CsvPreviewRow[]
}
export type BudgetStatus = 'ON_TRACK' | 'NEAR_LIMIT' | 'OVER_BUDGET'
export type Budget = {
  id: string
  month: string
  category: string
  limit: number
  actual: number
  remaining: number
  percentage: number
  status: BudgetStatus
}
export type MonthComparison = { current: number; previous: number; difference: number; percentageChange: number | null }
export type MonthlyReport = {
  month: string
  income: number
  expenses: number
  balance: number
  transactionCount: number
  incomeComparison: MonthComparison
  expenseComparison: MonthComparison
  categories: { category: string; amount: number; percentage: number }[]
  trends: { month: string; income: number; expenses: number; balance: number }[]
}
export const api = axios.create({ baseURL: '/api' })

export function authorization(token: string) {
  return { Authorization: `Bearer ${token}` }
}
