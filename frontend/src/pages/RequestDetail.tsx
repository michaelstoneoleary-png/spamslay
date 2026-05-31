import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { requestsApi, type RequestBroker } from '../lib/api';
import clsx from 'clsx';

const BROKER_STATUS_COLORS: Record<RequestBroker['status'], string> = {
  queued: 'bg-gray-100 text-gray-600',
  submitted: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  skipped: 'bg-gray-100 text-gray-500',
};

const BROKER_STATUS_ICONS: Record<RequestBroker['status'], string> = {
  queued: '⏳',
  submitted: '📤',
  confirmed: '✅',
  failed: '❌',
  skipped: '⏭️',
};

export default function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['request', id],
    queryFn: () => requestsApi.get(id!).then((r) => r.data),
    refetchInterval: (query) => {
      const status = query.state.data?.request.status;
      return status === 'in_progress' || status === 'queued' ? 10_000 : false;
    },
  });

  const cancel = useMutation({
    mutationFn: () => requestsApi.cancel(id!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['request', id] });
      qc.invalidateQueries({ queryKey: ['requests'] });
    },
  });

  if (isLoading) return <div className="text-center py-16 text-gray-500">Loading...</div>;
  if (error || !data) return <div className="text-center py-16 text-red-600">Not found.</div>;

  const { request, brokers } = data;
  const confirmed = brokers.filter((b) => b.status === 'confirmed').length;
  const total = brokers.length;
  const pct = total ? Math.round((confirmed / total) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link to="/dashboard" className="text-sm text-brand-600 hover:underline mb-6 block">
        ← Back to dashboard
      </Link>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold">Removal Campaign</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Started {new Date(request.created_at).toLocaleDateString()}
            </p>
          </div>
          {(request.status === 'queued' || request.status === 'in_progress') && (
            <button
              onClick={() => cancel.mutate()}
              disabled={cancel.isPending}
              className="text-sm text-red-600 hover:text-red-700 border border-red-200 px-3 py-1.5 rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="mb-2 flex justify-between text-sm">
          <span className="text-gray-600">{confirmed} of {total} brokers confirmed</span>
          <span className="font-medium">{pct}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className="bg-brand-500 h-2 rounded-full transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="space-y-2">
        {brokers.map((b) => (
          <div
            key={b.id}
            className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">{BROKER_STATUS_ICONS[b.status]}</span>
              <div>
                <p className="font-medium text-sm">{b.broker_name}</p>
                <p className="text-xs text-gray-500 capitalize">{b.category.replace('_', ' ')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {b.confirmed_at && (
                <span className="text-xs text-gray-500">
                  {new Date(b.confirmed_at).toLocaleDateString()}
                </span>
              )}
              {b.retries > 0 && b.status === 'failed' && (
                <span className="text-xs text-orange-600">{b.retries} retries</span>
              )}
              <span
                className={clsx(
                  'text-xs font-medium px-2 py-0.5 rounded-full capitalize',
                  BROKER_STATUS_COLORS[b.status]
                )}
              >
                {b.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
