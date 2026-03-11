import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'

export default function ExpensePage() {
  const { groupId } = useParams<{ groupId: string }>()
  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ['expenses', groupId],
    queryFn: () => api.getExpenses(groupId!),
    enabled: !!groupId,
  })

  const { data: groups = [] } = useQuery({ queryKey: ['groups'], queryFn: api.getGroups })
  const group = groups.find((g) => g.id === groupId)

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 px-6 py-4">
        <Link to={`/groups/${groupId}`} className="text-slate-400 hover:text-slate-200 text-sm">
          ← {group?.name ?? 'Group'}
        </Link>
        <div className="flex items-center justify-between mt-2">
          <h1 className="text-xl font-bold text-slate-100">Expenses</h1>
          <Link
            to={`/groups/${groupId}/expenses/new`}
            className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm"
          >
            Add expense
          </Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-8">
        {isLoading ? (
          <div className="text-slate-400">Loading expenses...</div>
        ) : expenses.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            No expenses yet.
            <Link
              to={`/groups/${groupId}/expenses/new`}
              className="block mt-2 text-primary-400 hover:text-primary-300"
            >
              Add your first expense
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {expenses.map((e) => (
              <div
                key={e.id}
                className="p-4 rounded-xl bg-slate-900/50 border border-slate-800"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-slate-100">
                      {e.category} — {e.currency} {Number(e.total_amount).toFixed(2)}
                    </h3>
                    {e.description && (
                      <p className="text-sm text-slate-500 mt-1">{e.description}</p>
                    )}
                    <p className="text-xs text-slate-600 mt-1">
                      {new Date(e.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-xs ${
                      e.status === 'disputed'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    {e.status}
                  </span>
                </div>
                {e.splits?.length > 0 && (
                  <div className="mt-3 text-sm text-slate-400">
                    Splits: {e.splits.map((s) => `$${Number(s.amount).toFixed(2)}`).join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
