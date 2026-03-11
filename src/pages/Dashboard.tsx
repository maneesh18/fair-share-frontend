import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../hooks/useAuth'

export default function Dashboard() {
  const { logout } = useAuth()
  const [showCreate, setShowCreate] = useState(false)
  const [newGroupName, setNewGroupName] = useState('')
  const queryClient = useQueryClient()

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: api.getGroups,
  })

  const createMutation = useMutation({
    mutationFn: (name: string) => api.createGroup(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] })
      setShowCreate(false)
      setNewGroupName('')
    },
  })

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-primary-400">Fairshare</h1>
        <button
          onClick={logout}
          className="text-slate-400 hover:text-slate-200 text-sm"
        >
          Logout
        </button>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-slate-100">Your Groups</h2>
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white font-medium text-sm"
          >
            New Group
          </button>
        </div>

        {showCreate && (
          <div className="mb-6 p-4 rounded-xl bg-slate-900/50 border border-slate-800">
            <input
              type="text"
              placeholder="Group name"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 mb-3"
            />
            <div className="flex gap-2">
              <button
                onClick={() => createMutation.mutate(newGroupName)}
                disabled={!newGroupName.trim() || createMutation.isPending}
                className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm disabled:opacity-50"
              >
                Create
              </button>
              <button
                onClick={() => { setShowCreate(false); setNewGroupName('') }}
                className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="text-slate-400">Loading...</div>
        ) : groups.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            No groups yet. Create one to get started.
          </div>
        ) : (
          <div className="space-y-3">
            {groups.map((g) => (
              <Link
                key={g.id}
                to={`/groups/${g.id}`}
                className="block p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-600 transition"
              >
                <h3 className="font-medium text-slate-100">{g.name}</h3>
                <p className="text-sm text-slate-500 mt-1">View group</p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
