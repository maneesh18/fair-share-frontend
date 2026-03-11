import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

interface Split {
  user_id: string
  amount: number
}

export default function AddExpensePage() {
  const { groupId } = useParams<{ groupId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [totalAmount, setTotalAmount] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [splits, setSplits] = useState<Split[]>([])

  const { data: members = [] } = useQuery({
    queryKey: ['members', groupId],
    queryFn: () => api.getGroupMembers(groupId!),
    enabled: !!groupId,
  })

  // For MVP, we need member user IDs. Since we don't have a members endpoint that returns users,
  // we'll use a simplified form: one split with placeholder. In production you'd fetch members.
  const createMutation = useMutation({
    mutationFn: (data: { group_id: string; total_amount: number; category: string; description?: string; splits: Array<{ user_id: string; amount: number }> }) =>
      api.createExpense(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses', groupId] })
      navigate(`/groups/${groupId}/expenses`)
    },
  })

  const total = parseFloat(totalAmount) || 0
  const splitSum = splits.reduce((s, sp) => s + sp.amount, 0)
  const valid = total > 0 && category.trim() && Math.abs(splitSum - total) < 0.01

  function addSplit() {
    setSplits((prev) => [...prev, { user_id: '', amount: 0 }])
  }

  function updateSplit(i: number, field: 'user_id' | 'amount', value: string | number) {
    setSplits((prev) => {
      const next = [...prev]
      next[i] = { ...next[i], [field]: typeof value === 'string' ? value : value }
      return next
    })
  }

  function removeSplit(i: number) {
    setSplits((prev) => prev.filter((_, idx) => idx !== i))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!groupId || !valid) return
    const ss = splits.filter((s) => s.user_id && s.amount > 0)
    if (ss.length === 0) {
      alert('Add at least one split with a valid user ID and amount.')
      return
    }
    createMutation.mutate({
      group_id: groupId,
      total_amount: total,
      category: category.trim(),
      description: description.trim() || undefined,
      splits: ss,
    })
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 px-6 py-4">
        <Link to={`/groups/${groupId}/expenses`} className="text-slate-400 hover:text-slate-200 text-sm">
          ← Expenses
        </Link>
        <h1 className="text-xl font-bold text-slate-100 mt-2">Add expense</h1>
      </header>
      <main className="max-w-xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Total amount</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Food, Travel"
              required
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Description (optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-400">Splits</label>
              <button type="button" onClick={addSplit} className="text-primary-400 text-sm hover:text-primary-300">
                + Add split
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-2">
              Splits must sum to total. Select member and amount per person.
            </p>
            {splits.map((s, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <select
                  value={s.user_id}
                  onChange={(e) => updateSplit(i, 'user_id', e.target.value)}
                  className="flex-1 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-sm"
                >
                  <option value="">Select member</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.user_id}>
                      {m.name ?? m.email ?? m.user_id}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Amount"
                  value={s.amount || ''}
                  onChange={(e) => updateSplit(i, 'amount', parseFloat(e.target.value) || 0)}
                  className="w-24 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-sm"
                />
                <button type="button" onClick={() => removeSplit(i)} className="text-red-400 hover:text-red-300">
                  ×
                </button>
              </div>
            ))}
            {splits.length > 0 && (
              <p className={`text-sm ${Math.abs(splitSum - total) < 0.01 ? 'text-green-400' : 'text-amber-400'}`}>
                Sum: {splitSum.toFixed(2)} {Math.abs(splitSum - total) < 0.01 ? '✓' : `(need ${total.toFixed(2)})`}
              </p>
            )}
          </div>

          {createMutation.isError && (
            <div className="p-3 rounded-lg bg-red-500/10 text-red-400 text-sm">
              {createMutation.error instanceof Error ? createMutation.error.message : 'Failed to create expense'}
            </div>
          )}

          <button
            type="submit"
            disabled={!valid || createMutation.isPending}
            className="w-full py-2.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-white font-medium disabled:opacity-50"
          >
            {createMutation.isPending ? 'Creating...' : 'Create expense'}
          </button>
        </form>
      </main>
    </div>
  )
}
