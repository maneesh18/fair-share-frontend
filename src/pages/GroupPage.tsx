import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'

export default function GroupPage() {
  const { groupId } = useParams<{ groupId: string }>()
  const { data: groups = [] } = useQuery({ queryKey: ['groups'], queryFn: api.getGroups })
  const group = groups.find((g) => g.id === groupId)

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 px-6 py-4">
        <Link to="/" className="text-slate-400 hover:text-slate-200 text-sm">
          ← Dashboard
        </Link>
        <h1 className="text-xl font-bold text-slate-100 mt-2">
          {group?.name ?? 'Group'}
        </h1>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link
            to={`/groups/${groupId}/expenses`}
            className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-primary-600 transition"
          >
            <h3 className="font-medium text-slate-100">Expenses</h3>
            <p className="text-sm text-slate-500 mt-1">View and add expenses</p>
          </Link>
          <Link
            to={`/groups/${groupId}/trust`}
            className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-primary-600 transition"
          >
            <h3 className="font-medium text-slate-100">Trust Leaderboard</h3>
            <p className="text-sm text-slate-500 mt-1">Member trust scores</p>
          </Link>
          <Link
            to={`/groups/${groupId}/analytics`}
            className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-primary-600 transition"
          >
            <h3 className="font-medium text-slate-100">Analytics</h3>
            <p className="text-sm text-slate-500 mt-1">Spend and behavior metrics</p>
          </Link>
        </div>

        <div className="rounded-xl bg-slate-900/50 border border-slate-800 p-6">
          <h3 className="font-medium text-slate-100 mb-2">Quick actions</h3>
          <Link
            to={`/groups/${groupId}/expenses/new`}
            className="inline-flex items-center px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm"
          >
            Add expense
          </Link>
        </div>
      </main>
    </div>
  )
}
