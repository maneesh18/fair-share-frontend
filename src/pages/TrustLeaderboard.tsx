import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'

export default function TrustLeaderboard() {
  const { groupId } = useParams<{ groupId: string }>()
  const { data: scores = [], isLoading } = useQuery({
    queryKey: ['trust', groupId],
    queryFn: () => api.getTrustScores(groupId!),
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
        <h1 className="text-xl font-bold text-slate-100 mt-2">Trust Leaderboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Behavioral trust scores (0–100). Higher is better.
        </p>
      </header>
      <main className="max-w-2xl mx-auto px-6 py-8">
        {isLoading ? (
          <div className="text-slate-400">Loading...</div>
        ) : scores.length === 0 ? (
          <div className="text-slate-400">No members with trust scores yet.</div>
        ) : (
          <div className="space-y-3">
            {scores.map((s, i) => (
              <div
                key={s.user_id}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      i === 0
                        ? 'bg-amber-500/20 text-amber-400'
                        : i === 1
                        ? 'bg-slate-400/20 text-slate-300'
                        : i === 2
                        ? 'bg-amber-700/20 text-amber-600'
                        : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    {s.rank ?? i + 1}
                  </span>
                  <span className="font-medium text-slate-100">{s.name ?? s.user_id}</span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-mono ${
                    Number(s.trust_score) >= 80
                      ? 'bg-primary-500/20 text-primary-400'
                      : Number(s.trust_score) >= 50
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {Number(s.trust_score).toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
