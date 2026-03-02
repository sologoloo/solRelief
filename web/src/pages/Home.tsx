import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCampaigns, Campaign } from '../lib/api';
import { lamportsToSol } from '../lib/solana';

export default function Home() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCampaigns()
      .then(setCampaigns)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 border border-gray-800/60 p-8 sm:p-12 mb-10 animate-fade-in">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-blue-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-slow" />
              Powered by Solana
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 text-balance">
              Transparent Relief
              <span className="gradient-text"> Fund Tracking</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-lg">
              Every donation on-chain. Every spend visible. Trust through transparency.
            </p>
          </div>
          <Link
            to="/create"
            className="btn-glow bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-7 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 whitespace-nowrap flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Create Campaign
          </Link>
        </div>

        {/* Quick stats */}
        {!loading && campaigns.length > 0 && (
          <div className="relative mt-8 pt-6 border-t border-gray-800/80 flex flex-wrap gap-8">
            <div>
              <p className="text-2xl font-bold text-white">{campaigns.length}</p>
              <p className="text-gray-500 text-sm">Active Campaigns</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-400">
                {campaigns.reduce((sum, c) => sum + (c._count?.donations ?? 0), 0)}
              </p>
              <p className="text-gray-500 text-sm">Total Donations</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-teal-400">
                {lamportsToSol(
                  campaigns.reduce((sum, c) => sum + Number(c.totalDonated || 0), 0),
                ).toFixed(2)}{' '}
                SOL
              </p>
              <p className="text-gray-500 text-sm">Total Raised</p>
            </div>
          </div>
        )}
      </div>

      {/* Section title */}
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-xl font-bold text-white">All Campaigns</h2>
        <div className="flex-1 h-px bg-gradient-to-r from-gray-800 to-transparent" />
      </div>

      {/* Loading state */}
      {loading && (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-5 bg-gray-800 rounded-lg w-3/4 mb-3" />
              <div className="h-4 bg-gray-800/60 rounded-lg w-full mb-2" />
              <div className="h-4 bg-gray-800/60 rounded-lg w-2/3 mb-4" />
              <div className="flex gap-3">
                <div className="h-8 bg-gray-800 rounded-lg w-24" />
                <div className="h-8 bg-gray-800 rounded-lg w-20" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="glass-card p-6 border-red-500/30 text-center">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-400 font-medium">Failed to load campaigns</p>
          <p className="text-gray-500 text-sm mt-1">{error}</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && campaigns.length === 0 && (
        <div className="glass-card p-12 text-center animate-fade-in-up">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500/10 to-teal-500/10 flex items-center justify-center mx-auto mb-5">
            <svg className="w-10 h-10 text-emerald-500/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No campaigns yet</h3>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            Be the first to start a transparent relief fund on Solana.
          </p>
          <Link
            to="/create"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:from-emerald-500 hover:to-teal-500 transition-all"
          >
            Create your first campaign
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      )}

      {/* Campaign grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {campaigns.map((c, i) => {
          const target = c.targetLamports ? Number(c.targetLamports) : null;
          const raised = Number(c.totalDonated || 0);
          const pct = target && target > 0 ? Math.min(100, (raised / target) * 100) : null;

          return (
            <Link
              key={c.id}
              to={`/campaigns/${c.id}`}
              className="group glass-card card-shine p-6 hover:border-emerald-500/40 hover:bg-gray-900/80 transition-all duration-300 animate-fade-in-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'backwards' }}
            >
              {/* Header row */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <h2 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                  {c.title}
                </h2>
                <svg className="w-5 h-5 text-gray-600 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>

              <p className="text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">
                {c.description || 'No description provided.'}
              </p>

              {/* Progress bar */}
              {pct !== null && (
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                    <span className="text-emerald-400 font-medium">{pct.toFixed(0)}% funded</span>
                    <span>{lamportsToSol(target!).toFixed(2)} SOL goal</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Stats row */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className="badge bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                  {c._count?.donations ?? 0} donations
                </span>
                <span className="badge bg-orange-500/10 text-orange-400 border border-orange-500/20">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  {c._count?.spends ?? 0} spends
                </span>
                {target && (
                  <span className="badge bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    🎯 {lamportsToSol(target).toFixed(2)} SOL
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
