const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getToken(): string | null {
  return localStorage.getItem('fairshare_token')
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { detail?: string }).detail || res.statusText)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  async register(email: string, name: string, password: string) {
    const user = await request<{ id: string; email: string; name: string; created_at: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ email, name, password }),
      }
    )
    return user
  },

  async login(email: string, password: string) {
    const { access_token } = await request<{ access_token: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    )
    return access_token
  },

  async getGroups() {
    return request<Array<{ id: string; name: string; created_by: string; created_at: string }>>(
      '/groups'
    )
  },

  async createGroup(name: string) {
    return request<{ id: string; name: string; created_by: string; created_at: string }>(
      '/groups',
      { method: 'POST', body: JSON.stringify({ name }) }
    )
  },

  async getGroupMembers(groupId: string) {
    return request<Array<{ id: string; user_id: string; role: string; trust_score: number; name: string | null; email: string | null }>>(
      `/groups/${groupId}/members`
    )
  },

  async addGroupMember(groupId: string, userId: string) {
    return request(`/groups/${groupId}/members`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId }),
    })
  },

  async getExpenses(groupId: string) {
    return request<Array<{
      id: string
      group_id: string
      created_by: string
      total_amount: number
      currency: string
      category: string
      description: string | null
      status: string
      created_at: string
      splits: Array<{ id: string; user_id: string; amount: number }>
    }>>(`/expenses/groups/${groupId}`)
  },

  async createExpense(data: {
    group_id: string
    total_amount: number
    currency?: string
    category: string
    description?: string
    splits: Array<{ user_id: string; amount: number }>
  }) {
    return request(`/expenses`, {
      method: 'POST',
      body: JSON.stringify({ ...data, currency: data.currency ?? 'USD' }),
    })
  },

  async uploadReceipt(expenseId: string, imageUrl: string) {
    return request(`/expenses/${expenseId}/receipt`, {
      method: 'POST',
      body: JSON.stringify({ image_url: imageUrl }),
    })
  },

  async createDispute(expenseId: string, reason: string) {
    return request(`/expenses/${expenseId}/dispute`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    })
  },

  async getBalances(groupId: string) {
    const r = await request<{ group_id: string; balances: Array<{ from_user_id: string; to_user_id: string; amount: number; updated_at: string }> }>(
      `/groups/${groupId}/balances`
    )
    return r.balances
  },

  async getTrustScores(groupId: string) {
    const r = await request<{ group_id: string; scores: Array<{ user_id: string; name: string | null; trust_score: number; rank?: number }> }>(
      `/groups/${groupId}/trust`
    )
    return r.scores
  },

  async getAnalytics(groupId: string, period = 'all') {
    return request<{
      group_id: string
      period: string
      total_spend: number
      spend_by_user: Record<string, number>
      spend_by_category: Record<string, number>
      highest_trust_user: string | null
      lowest_trust_user: string | null
      most_disputed_user: string | null
      computed_at: string
    }>(`/groups/${groupId}/analytics?period=${encodeURIComponent(period)}`)
  },
}
