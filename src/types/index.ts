export interface User {
  id: string
  email: string
  name: string
  created_at: string
}

export interface Group {
  id: string
  name: string
  created_by: string
  created_at: string
}

export interface GroupMember {
  id: string
  group_id: string
  user_id: string
  role: string
  trust_score: number
  joined_at: string
}

export interface ExpenseSplit {
  id: string
  user_id: string
  amount: number
}

export interface Expense {
  id: string
  group_id: string
  created_by: string
  total_amount: number
  currency: string
  category: string
  description: string | null
  status: string
  created_at: string
  splits: ExpenseSplit[]
}

export interface TrustScoreItem {
  user_id: string
  name: string | null
  trust_score: number
  rank?: number
}

export interface Analytics {
  group_id: string
  period: string
  total_spend: number
  spend_by_user: Record<string, number>
  spend_by_category: Record<string, number>
  highest_trust_user: string | null
  lowest_trust_user: string | null
  most_disputed_user: string | null
  computed_at: string
}

export interface BalanceItem {
  from_user_id: string
  to_user_id: string
  amount: number
  updated_at: string
}
