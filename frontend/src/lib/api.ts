import axios from 'axios'

export type Role = 'VOLUNTEER' | 'TREASURER' | 'OFFICER'
export interface User { id: number; name: string; email: string; role: Role; clubName?: string }
export interface Campaign {
  id: number; title: string; purpose: string; clubName: string
  targetAmount: number; collectedAmount: number; spentAmount: number
  status: 'PENDING' | 'APPROVED' | 'CLOSED'; approvalTxHash?: string | null
}
export interface Donation {
  id: number; campaignId: number; campaignTitle: string; donorName: string
  amount: number; trackingCode: string; privacyCommitment: string; batchId: number | null
}
export interface Batch { id: number; totalAmount: number; batchHash: string; cardanoTxHash: string | null }
export interface Expense {
  id: number; campaignId: number; amount: number; description: string
  billUrl: string | null; billHash: string; cardanoTxHash: string | null; approved: boolean
}
export interface Tracking {
  trackingCode: string; yourContribution: number; donorConfirmed: boolean; privacyCommitment: string
  batchCardanoTxHash: string | null; campaign: Campaign; approvedExpenses: Expense[]
}

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api' })
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('uft_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

export function errMsg(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) return 'Cannot reach the server. Check that the backend is running on port 8080.'
    return e.response.data?.message ?? e.response.data?.error ?? `Request failed (${e.response.status})`
  }
  return e instanceof Error ? e.message : 'Something went wrong.'
}

export const rs = (n: number) => `Rs. ${Number(n).toLocaleString('en-LK')}`
export const explorer = (tx: string) => `https://preprod.cardanoscan.io/transaction/${tx}`
