import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { getCampaign, getActivity, Campaign, Activity } from '../lib/api';
import { lamportsToSol, explorerUrl, shortAddress } from '../lib/solana';
import DonateWidget from '../components/DonateWidget';
import AdminSpendPanel from '../components/AdminSpendPanel';
import ActivityList from '../components/ActivityList';

export default function CampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const { publicKey } = useWallet();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!id) return;
    try {
      const [c, a] = await Promise.all([getCampaign(id), getActivity(id)]);
      setCampaign(c);
      setActivity(a);
    } catch (err: any) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 animate-pulse">
        <div className="h-4 bg-gray-800 rounded w-32 mb-6" />
        <div className="h-8 bg-gray-800 rounded w-2/3 mb-3" />
        <div className="h-5 bg-gray-800/60 rounded w-full mb-8" />
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card p-6 h-24" />
          ))}
        </div>
      </div>
    );
  }
  if (error || !campaign) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <p className="text-red-400 font-semibold text-lg mb-2">
          {error || 'Campaign not found'}
        </p>
        <Link to="/" className="text-emerald-400 hover:text-emerald-300 text-sm font-medium inline-flex items-center gap-1.5 mt-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to campaigns
        </Link>
      </div>
    );
  }

  const isOrganizer = publicKey?.toBase58() === campaign.organizerPubkey;
  const raised = Number(campaign.totalDonated || 0);
  const spent = Number(campaign.totalSpent || 0);
  const balance = Number(campaign.balance || 0);
  const target = campaign.targetLamports ? Number(campaign.targetLamports) : null;
  const pct = target && target > 0 ? Math.min(100, (raised / target) * 100) : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Back link */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-300 text-sm mb-6 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        All campaigns
      </Link>

      {/* Title section */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">{campaign.title}</h1>
            <p className="text-gray-400 leading-relaxed text-lg">
              {campaign.description || 'No description provided.'}
            </p>
          </div>
          {isOrganizer && (
            <span className="badge bg-orange-500/10 text-orange-400 border border-orange-500/20 shrink-0">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
              </svg>
              Organizer
            </span>
          )}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-5 group hover:border-emerald-500/30 transition-colors">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
            <span className="text-gray-500 text-sm font-medium">Raised</span>
          </div>
          <p className="text-emerald-400 text-2xl font-bold">
            {lamportsToSol(raised).toFixed(4)}
            <span className="text-base font-semibold ml-1 text-emerald-500/70">SOL</span>
          </p>
        </div>
        <div className="glass-card p-5 group hover:border-orange-500/30 transition-colors">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
              <svg className="w-5 h-5 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </div>
            <span className="text-gray-500 text-sm font-medium">Spent</span>
          </div>
          <p className="text-orange-400 text-2xl font-bold">
            {lamportsToSol(spent).toFixed(4)}
            <span className="text-base font-semibold ml-1 text-orange-500/70">SOL</span>
          </p>
        </div>
        <div className="glass-card p-5 group hover:border-blue-500/30 transition-colors">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
              </svg>
            </div>
            <span className="text-gray-500 text-sm font-medium">Balance</span>
          </div>
          <p className="text-blue-400 text-2xl font-bold">
            {lamportsToSol(balance).toFixed(4)}
            <span className="text-base font-semibold ml-1 text-blue-500/70">SOL</span>
          </p>
        </div>
      </div>

      {/* Progress bar */}
      {pct !== null && target && (
        <div className="glass-card p-5 mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white font-semibold">{pct.toFixed(1)}% funded</span>
            <span className="text-gray-400">
              {lamportsToSol(raised).toFixed(2)} / {lamportsToSol(target).toFixed(2)} SOL
            </span>
          </div>
          <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-700 relative"
              style={{ width: `${pct}%` }}
            >
              {pct > 5 && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer bg-[length:200%_100%]" />
              )}
            </div>
          </div>
          {pct >= 100 && (
            <p className="text-emerald-400 text-sm font-semibold mt-2 flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Goal reached!
            </p>
          )}
        </div>
      )}

      {/* Campaign info */}
      <div className="glass-card p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Details</h3>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Campaign Address</span>
            <a
              href={explorerUrl(campaign.campaignAddress, 'address')}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 hover:text-emerald-300 font-mono text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              {shortAddress(campaign.campaignAddress)}
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </a>
          </div>
          <div className="border-t border-gray-800/50" />
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Organizer</span>
            <a
              href={explorerUrl(campaign.organizerPubkey, 'address')}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 hover:text-emerald-300 font-mono text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              {shortAddress(campaign.organizerPubkey)}
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </a>
          </div>
          <div className="border-t border-gray-800/50" />
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Created</span>
            <span className="text-gray-300">
              {new Date(campaign.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Donate widget */}
      <DonateWidget campaign={campaign} onSuccess={refresh} />

      {/* Admin spend panel (organizer only) */}
      {isOrganizer && (
        <AdminSpendPanel campaign={campaign} onSuccess={refresh} />
      )}

      {/* Activity feed */}
      <ActivityList activity={activity} />
    </div>
  );
}
