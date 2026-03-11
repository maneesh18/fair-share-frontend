import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'

export default function AnalyticsPage() {
  const { groupId } = useParams<{ groupId: string }>()
  const { data, isLoading } = useQuery({
    queryKey: ['analytics', groupId],
    queryFn: () => api.getAnalytics(groupId!),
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
        <h1 className="text-xl font-bold text-slate-100 mt-2">Analytics</h1>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-8">
        {isLoading ? (
          <div className="text-slate-400">Loading analytics...</div>
        ) : !data ? (
          <div className="text-slate-400">No analytics data.</div>
        ) : (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-800">
              <h3 className="text-sm font-medium text-slate-400 mb-1">Total spend</h3>
              <p className="text-3xl font-bold text-primary-400">
                $ {Number(data.total_spend).toFixed(2)}
              </p>
            </div>

            {Object.keys(data.spend_by_user).length > 0 && (
              <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-800">
                <h3 className="text-sm font-medium text-slate-400 mb-4">Spend by user</h3>
                <div className="space-y-2">
                  {Object.entries(data.spend_by_user).map(([name, amt]) => (
                    <div key={name} className="flex justify-between">
                      <span className="text-slate-300">{name}</span>
                      <span className="font-mono text-slate-100">$ {Number(amt).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Object.keys(data.spend_by_category).length > 0 && (
              <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-800">
                <h3 className="text-sm font-medium text-slate-400 mb-4">Spend by category</h3>
                <div className="space-y-2">
                  {Object.entries(data.spend_by_category).map(([cat, amt]) => (
                    <div key={cat} className="flex justify-between">
                      <span className="text-slate-300">{cat}</span>
                      <span className="font-mono text-slate-100">$ {Number(amt).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                <h4 className="text-xs text-slate-500 uppercase tracking-wide">Highest trust</h4>
                <p className="mt-1 font-medium text-primary-400">
                  {data.highest_trust_user ?? '—'}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                <h4 className="text-xs text-slate-500 uppercase tracking-wide">Lowest trust</h4>
                <p className="mt-1 font-medium text-amber-400">
                  {data.lowest_trust_user ?? '—'}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                <h4 className="text-xs text-slate-500 uppercase tracking-wide">Most disputed</h4>
                <p className="mt-1 font-medium text-red-400">
                  {data.most_disputed_user ?? '—'}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
