import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { requestsApi, type RemovalRequest } from '../lib/api';
import { useMe } from '../hooks/useAuth';
import clsx from 'clsx';

const STATUS_LABELS: Record<RemovalRequest['status'], string> = {
  queued: 'Queued',
  in_progress: 'In Progress',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

const STATUS_COLORS: Record<RemovalRequest['status'], string> = {
  queued: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-500',
};

export default function Dashboard() {
  const { data: user } = useMe();
  const qc = useQueryClient();

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['requests'],
    queryFn: () => requestsApi.list().then((r) => r.data),
  });

  const startRemoval = useMutation({
    mutationFn: () => requestsApi.create(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['requests'] }),
  });

  const activeRequest = requests.find((r) =>
    ['queued', 'in_progress'].includes(r.status)
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome, {user?.first_name ?? 'there'}
          </h1>
          <p className="text-gray-600 mt-1">
            {activeRequest
              ? 'Your removal campaign is running.'
              : 'Start a removal campaign to clean your data.'}
          </p>
        </div>
        {!activeRequest && (
          <button
            onClick={() => startRemoval.mutate()}
            disabled={startRemoval.isPending}
            className="bg-brand-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-brand-700 disabled:opacity-50"
          >
            {startRemoval.isPending ? 'Starting...' : 'Start Removal'}
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-gray-500">Loading...</div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <p className="text-4xl mb-4">🛡️</p>
          <p className="text-lg font-semibold mb-2">No removal campaigns yet</p>
          <p className="text-gray-600 mb-6">
            Start your first campaign to remove your data from 18+ brokers.
          </p>
          <button
            onClick={() => startRemoval.mutate()}
            disabled={startRemoval.isPending}
            className="bg-brand-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-brand-700 disabled:opacity-50"
          >
            Start Removal Campaign
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <Link
              key={req.id}
              to={`/requests/${req.id}`}
              className="block bg-white border border-gray-200 rounded-xl p-5 hover:border-brand-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Removal Campaign</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Started {new Date(req.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={clsx(
                      'text-xs font-medium px-2.5 py-1 rounded-full',
                      STATUS_COLORS[req.status]
                    )}
                  >
                    {STATUS_LABELS[req.status]}
                  </span>
                  <span className="text-gray-400 text-sm">→</span>
                </div>
              </div>
              {req.completed_at && (
                <p className="text-sm text-green-700 mt-2">
                  Completed {new Date(req.completed_at).toLocaleDateString()}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
